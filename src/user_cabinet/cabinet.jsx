import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Button, Container, Form, Spinner, Alert } from "react-bootstrap";
import { FaPlus } from "react-icons/fa";
import CardImage from "../components/CardImage";
import DeleteForm from "../components/DeleteForm";
import LimitForm from "../components/LimitForm";
import Header from "../components/Header";
import PreviewWarningModal from "../components/PreviewWarningModal";
import { toggleDefaultCardUser } from "../modules/setDefaultUser";
import { LanguageContext } from "../context/LanguageContext";


const Cabinet = () => {
  const [showDelete, setShowDelete] = useState(false);
  const [cardToDelete, setCardToDelete] = useState(null);
  const [defaultCard, setDefaultCard] = useState(null);
  const [cards, setCards] = useState([]);
  const [user] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPreviewWarning, setShowPreviewWarning] = useState(false);
  const [previewMessage, setPreviewMessage] = useState("");
  const [showLimitModal, setShowLimitModal] = useState(false); 
  const { t } = useContext(LanguageContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("authToken");

        if (!token) {
          console.warn("No auth token found — redirecting to login page...");
          navigate("/authorization");
          return;
        }

        const response = await fetch("https://bot-speaker.com/cards/users/me", {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          console.warn("User is not authorized — redirecting to login page...");
          navigate("/authorization");
          return;
        }

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const cardsRes = await fetch(
          "https://bot-speaker.com/cards/business-cards",
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!cardsRes.ok) {
          throw new Error("Failed to load business cards");
        }

        const cardsData = await cardsRes.json();

        const storedDefault = localStorage.getItem("defaultCardId");

        if (localStorage.getItem("defaultCardId")) {
          const savedId = Number(localStorage.getItem("defaultCardId"));
          const stillSelected = cardsData.find(
            (c) => c.id === savedId && c.is_selected
          );

          if (!stillSelected) {
            const token = localStorage.getItem("authToken");
            fetch(
              `https://bot-speaker.com/cards/business-cards/${savedId}/select`,
              {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
              }
            ).then(() => {
              setDefaultCard(savedId);
            });
          }
        }

        if (cardsData.length === 1) {
          setDefaultCard(cardsData[0].id);
          localStorage.setItem("defaultCardId", cardsData[0].id);
        } else if (storedDefault) {
          setDefaultCard(Number(storedDefault));
        } else {
          const defaultCard = cardsData.find((c) => c.is_selected);
          if (defaultCard) {
            setDefaultCard(defaultCard.id);
            localStorage.setItem("defaultCardId", defaultCard.id);
          }
        }

        setCards(cardsData);
        const defaultCard = cardsData.find((c) => c.is_selected);
        if (defaultCard) setDefaultCard(defaultCard.id);
      } catch (err) {
        console.error("Error loading user data:", err);
        setError("Failed to load user data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [navigate]);

  const handleDeleteClick = (cardId) => {
    setCardToDelete(cardId);
    setShowDelete(true);
  };

  const handleConfirmDelete = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const res = await fetch(
        `https://bot-speaker.com/cards/business-cards/${cardToDelete}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.status === 204) {
        setCards(cards.filter((card) => card.id !== cardToDelete));
      } else {
        alert("Failed to delete card. Please try again.");
      }
    } catch (err) {
      console.error("Error deleting card:", err);
      alert("An error occurred while deleting the card.");
    } finally {
      setShowDelete(false);
      setCardToDelete(null);
    }
  };

  const handleEditClick = (id) => {
    navigate(`/constructor/${id}`);
  };

  const handleSelectDefault = (cardId, isSelected) => {
    const token = localStorage.getItem("authToken");
    toggleDefaultCardUser(
      cardId,
      isSelected,
      token,
      cards,
      setCards,
      setDefaultCard
    );
  };

  const handleAddCard = () => {
    if (cards.length >= 3) {
      setShowLimitModal(true);
      return;
    }
    navigate("/constructor");
  };

  const handlePreview = (card) => {
    if (defaultCard !== card.id) {
      setPreviewMessage(t("previewMessage"));
      setShowPreviewWarning(true);
      return;
    }
    navigate(`/business-cards/public/${card.slug}`);
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center min-vh-100">
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="p-4">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="p-4">
      <Header user={user || "User"} />

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5>{t("myVcards")}</h5>
        <Button
          variant="light"
          onClick={handleAddCard}
          style={{ border: "1px solid black" }}
        >
          <FaPlus /> {t("addVcard")}
        </Button>
      </div>

      {cards.length === 0 ? (
        <Alert variant="info">{t("noVcards")}</Alert>
      ) : (
        cards.map((card) => (
          <Card
            key={card.id}
            className={`mb-3 ${
              defaultCard === card.id ? "border-primary" : ""
            }`}
          >
            <Card.Body className="d-flex justify-content-between align-items-center">
              <div>
                <CardImage
                  cardId={card.id}
                  backgroundColor={card.background_color}
                />
                <h6 className="mt-2">{card.title}</h6>
                <p className="text-muted">{card.description}</p>
                <Button
                  variant="light"
                  size="sm"
                  onClick={() => handleEditClick(card.id)}
                  className="me-2"
                >
                  {t("edit")}
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDeleteClick(card.id)}
                  className="me-2"
                >
                  {t("delete")}
                </Button>
                <Button
                  variant="info"
                  size="sm"
                  onClick={() => handlePreview(card)}
                  className="me-2"
                >
                  {t("preview")}
                </Button>
              </div>
              <Form.Check
                type="checkbox"
                label={t("setDefault")}
                checked={defaultCard === card.id}
                onChange={() =>
                  handleSelectDefault(card.id, defaultCard === card.id)
                }
              />
            </Card.Body>
          </Card>
        ))
      )}

      <DeleteForm
        show={showDelete}
        handleClose={() => setShowDelete(false)}
        handleConfirm={handleConfirmDelete}
      />

      <PreviewWarningModal
        show={showPreviewWarning}
        handleClose={() => setShowPreviewWarning(false)}
        message={previewMessage}
      />

      <LimitForm
        show={showLimitModal}
        handleClose={() => setShowLimitModal(false)}
      />
    </Container>
  );
};

export default Cabinet;
