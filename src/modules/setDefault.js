export const toggleDefaultCard = async (
  cardId,
  isSelected,
  token,
  cards,
  setCards,
  userId
) => {
  try {
    if (!cardId) throw new Error("Missing card ID");

    const endpoint = isSelected
      ? `https://bot-speaker.com/cards/business-cards/${cardId}/unselect`
      : `https://bot-speaker.com/cards/business-cards/${cardId}/select`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) throw new Error("Failed to update default card");

    const updatedCards = { ...cards };
    if (userId && updatedCards[userId]) {
      updatedCards[userId] = updatedCards[userId].map((c) =>
        (c.id || c.card_id) === cardId
          ? { ...c, is_selected: !isSelected }
          : { ...c, is_selected: false }
      );

      if (!isSelected) {
        localStorage.setItem(`defaultCardId_${userId}`, cardId);
      } else {
        localStorage.removeItem(`defaultCardId_${userId}`);
      }
    }

    setCards(updatedCards);

    return true;
  } catch (err) {
    console.error("Error toggling default card:", err);
    alert("Failed to update default card status.");
    return false;
  }
};
