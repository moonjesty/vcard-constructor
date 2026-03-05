import React, { useContext, useState, useEffect } from "react";
import { Container, Row, Col, Card, Button, Form, InputGroup, Spinner, Alert,} from "react-bootstrap";
import { FaSearch, FaPlus, FaPen, FaTrash, FaEye, FaUserPlus } from "react-icons/fa";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import axios from "axios";
import AddUserForm from "../components/AddUserForm";
import CardImage from "../components/CardImage";
import Header from "../components/Header";
import DeleteForm from "../components/DeleteForm";
import LimitForm from "../components/LimitForm";
import PreviewWarningModal from "../components/PreviewWarningModal";
import { useNavigate } from "react-router-dom";
import { toggleDefaultCard } from "../modules/setDefault";
import { LanguageContext } from "../context/LanguageContext";


function Admcabinet() {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [cards, setCards] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showDelete, setShowDelete] = useState(false);
  const [showLimit, setShowLimit] = useState(false);
  const [cardToDelete, setCardToDelete] = useState(null);
  const navigate = useNavigate();
  const [showPreviewWarning, setShowPreviewWarning] = useState(false);
  const [previewMessage, setPreviewMessage] = useState("");
  const { t } = useContext(LanguageContext);

  const [showAddUser, setShowAddUser] = useState(false);
  const handleUserAdded = (newUser) => {
    setUsers((prev) => [newUser, ...prev]);
  };
  

  useEffect(() => {
    const token = localStorage.getItem("authToken");

    if (!token) {
      navigate("/authorization");
      return;
    }

    const fetchUsersAndCards = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("authToken");
        const usersRes = await axios.get(
          "https://bot-speaker.com/cards/admin/users",
          {
            params: { page: 1, limit: 25 },
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const userList = usersRes.data.result || [];
        setUsers(userList);

        const cardsRes = await axios.get(
          "https://bot-speaker.com/cards/admin/business-cards",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const cardsData = cardsRes.data.result || [];
        
        const grouped = {};
        cardsData.forEach((card) => {
          const userId = card.owner_id;
          if (!userId) return;

          if (!grouped[userId]) grouped[userId] = [];
          grouped[userId].push(card);
        });

        for (const userId in grouped) {
          const savedDefaultId = localStorage.getItem(
            `defaultCardId_${userId}`
          );
          const serverDefault = grouped[userId].find((c) => c.is_selected);

          if (savedDefaultId && !serverDefault) {
            try {
              await fetch(
                `https://bot-speaker.com/cards/business-cards/${savedDefaultId}/select`,
                {
                  method: "POST",
                  headers: { Authorization: `Bearer ${token}` },
                }
              );
              grouped[userId] = grouped[userId].map((c) => ({
                ...c,
                is_selected:
                  String(c.id || c.card_id) === String(savedDefaultId),
              }));
            } catch (err) {
              console.warn(`Failed to reselect card for user ${userId}:`, err);
            }
          }
        }

        setCards({ ...grouped });
      } catch (err) {
        console.error("Error fetching admin data:", err);
        setError("Unable to load data.");
        if (err.response?.status === 401) {
          localStorage.removeItem("authToken");
          navigate("/authorization");
        }
      } finally {
        setLoading(false);
      }
    };


    fetchUsersAndCards();
  }, [navigate]);

  const handleEdit = (card, userId) => {
    const cardId = card.id || card.card_id;
    navigate(`/constructor/${cardId}?user_id=${userId}`);
  };


  const handleAdd = (userId) => {
    const userCards = cards[userId] || [];
    if (userCards.length >= 3) {
      setShowLimit(true);
      return;
    }
    navigate(`/constructor?user_id=${userId}`);
  };

  const handleDeleteClick = (cardId) => {
    setCardToDelete(cardId);
    setShowDelete(true);
  };

  const handleConfirmDelete = async () => {
    const token = localStorage.getItem("authToken");

    try {
      await axios.delete(`https://bot-speaker.com/cards/business-cards/${cardToDelete}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCards((prev) => {
        const updated = { ...prev };
        for (const userId in updated) {
          updated[userId] = updated[userId].filter(
            (c) => c.id !== cardToDelete && c.card_id !== cardToDelete
          );
        }
        return updated;
      });
    } catch (err) {
      console.error("Error deleting card:", err);
      alert("Failed to delete card.");
    } finally {
      setShowDelete(false);
      setCardToDelete(null);
    }
  };

  const handleSelectDefault = (cardId, isSelected, userId) => {
    const token = localStorage.getItem("authToken");
    toggleDefaultCard(cardId, isSelected, token, cards, setCards, userId);
  };

  const handlePreview = (card) => {
    if (!card.is_selected) {
      setPreviewMessage("You can preview only the default card.");
      setShowPreviewWarning(true);
      return;
    }
    navigate(`/business-cards/public/${card.slug}`);
  };

  // filter by email
  const filteredUsers = users.filter((u) =>
    (u.nickname || u.email || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <Container fluid className="p-4">
      <Header user="Admin" />

      <Row className="align-items-center mb-3">
        <Col>
          <h5 className="mb-0">{t("users")}</h5>
        </Col>
      </Row>

      <Row className="align-items-center mb-4 g-2 flex-wrap">
        <Col xs={12} md={6}>
          <InputGroup className="w-100">
            <Form.Control
              placeholder={t("searchUsers")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
          </InputGroup>
        </Col>

        <Col xs={12} md="auto" className="text-md-end text-center">
          <Button
            variant="success"
            onClick={() => setShowAddUser(true)}
            className="w-100 w-md-auto"
            style={{ height: "100%" }}
          >
            <FaUserPlus className="me-2" />
            {t("addUser")}
          </Button>
        </Col>
      </Row>

      {loading && (
        <div className="text-center my-4">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">{t("loading")}</p>
        </div>
      )}

      {error && <Alert variant="danger">{error}</Alert>}

      {!loading && !error && filteredUsers.length > 0
        ? filteredUsers.map((user) => (
            <Card key={user.id} className="mb-4 p-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="mb-0">{user.nickname || user.email}</h6>
                <Button
                  variant="light"
                  size="sm"
                  onClick={() => handleAdd(user.id)}
                >
                  <FaPlus /> {t("addVcard")}
                </Button>
              </div>

              <Row>
                {cards[user.id]?.length ? (
                  cards[user.id].map((card) => (
                    <Col
                      md={3}
                      sm={6}
                      key={card.card_id || card.id}
                      className="mb-3"
                    >
                      <Card
                        className={`text-center p-2 ${
                          card.is_selected
                            ? "border border-3 border-primary"
                            : ""
                        }`}
                        style={{
                          border: "1px solid #ccc",
                          borderRadius: "10px",
                          transition: "0.3s",
                        }}
                      >
                        <div
                          style={{
                            background: card.background_color || "#70C2FF",
                            height: "120px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            position: "relative",
                            overflow: "hidden",
                            borderRadius: "8px",
                          }}
                        >
                          <CardImage
                            cardId={card.id || card.card_id}
                            backgroundColor={card.background_color}
                            size="admin"
                          />

                          <div
                            style={{
                              position: "absolute",
                              top: "8px",
                              right: "8px",
                              display: "flex",
                              gap: "8px",
                            }}
                          >
                            <div
                              onClick={() => handlePreview(card)}
                              style={{
                                width: "28px",
                                height: "28px",
                                borderRadius: "50%",
                                backgroundColor: "#f0f0f0",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                transition: "all 0.2s ease",
                              }}
                              onMouseEnter={(e) =>
                                (e.currentTarget.style.backgroundColor =
                                  "#e0f2fe")
                              }
                              onMouseLeave={(e) =>
                                (e.currentTarget.style.backgroundColor =
                                  "#f0f0f0")
                              }
                            >
                              <FaEye
                                style={{ color: "#0dcaf0", fontSize: "14px" }}
                              />
                            </div>

                            <div
                              onClick={() => handleEdit(card, user.id)}
                              style={{
                                width: "28px",
                                height: "28px",
                                borderRadius: "50%",
                                backgroundColor: "#f0f0f0",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                transition: "all 0.2s ease",
                              }}
                              onMouseEnter={(e) =>
                                (e.currentTarget.style.backgroundColor =
                                  "#dbeafe")
                              }
                              onMouseLeave={(e) =>
                                (e.currentTarget.style.backgroundColor =
                                  "#f0f0f0")
                              }
                            >
                              <FaPen
                                style={{ color: "#0d6efd", fontSize: "14px" }}
                              />
                            </div>

                            <div
                              onClick={() =>
                                handleDeleteClick(card.card_id || card.id)
                              }
                              style={{
                                width: "28px",
                                height: "28px",
                                borderRadius: "50%",
                                backgroundColor: "#f0f0f0",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                transition: "all 0.2s ease",
                              }}
                              onMouseEnter={(e) =>
                                (e.currentTarget.style.backgroundColor =
                                  "#fee2e2")
                              }
                              onMouseLeave={(e) =>
                                (e.currentTarget.style.backgroundColor =
                                  "#f0f0f0")
                              }
                            >
                              <FaTrash
                                style={{ color: "#dc3545", fontSize: "14px" }}
                              />
                            </div>
                          </div>
                        </div>
                        <Card.Body>
                          <Card.Title>{card.title || "Untitled"}</Card.Title>

                          <OverlayTrigger
                            placement="top"
                            overlay={
                              <Tooltip id={`tooltip-${card.id}`}>
                                {t("default")}
                              </Tooltip>
                            }
                          >
                            <Form.Check
                              type="checkbox"
                              label="Default"
                              checked={!!card.is_selected}
                              onChange={() =>
                                handleSelectDefault(
                                  card.card_id || card.id,
                                  card.is_selected,
                                  user.id
                                )
                              }
                              style={{ cursor: "pointer" }}
                            />
                          </OverlayTrigger>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))
                ) : (
                  <p className="text-muted">{t("noVcards")}</p>
                )}
              </Row>
            </Card>
          ))
        : !loading && !error && <p>{t("noUsers")}</p>}

      <AddUserForm
        show={showAddUser}
        handleClose={() => setShowAddUser(false)}
        onUserAdded={handleUserAdded}
      />

      <DeleteForm
        show={showDelete}
        handleClose={() => setShowDelete(false)}
        handleConfirm={handleConfirmDelete}
      />

      <LimitForm show={showLimit} handleClose={() => setShowLimit(false)} />

      <PreviewWarningModal
        show={showPreviewWarning}
        handleClose={() => setShowPreviewWarning(false)}
        message={previewMessage}
      />
    </Container>
  );
}

export default Admcabinet;
