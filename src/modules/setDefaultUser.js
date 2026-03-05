export const toggleDefaultCardUser = async (
  cardId,
  isSelected,
  token,
  cards,
  setCards,
  setDefaultCard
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

    const updatedCards = cards.map((c) =>
      c.id === cardId
        ? { ...c, is_selected: !isSelected }
        : { ...c, is_selected: false }
    );

    setCards(updatedCards);

    if (!isSelected) {
      setDefaultCard(cardId);
      localStorage.setItem("defaultCardId", cardId);
    } else {
      setDefaultCard(null);
      localStorage.removeItem("defaultCardId");
    }

  } catch (err) {
    console.error("Error toggling default card:", err);
    alert("Failed to update default card status.");
  }
};
