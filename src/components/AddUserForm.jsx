import React, { useState, useContext } from "react";
import { Modal, Button, Form, Alert, Spinner } from "react-bootstrap";
import axios from "axios";
import { LanguageContext } from "../context/LanguageContext";

function AddUserForm({ show, handleClose, onUserAdded }) {
  const { t } = useContext(LanguageContext);

  const [formData, setFormData] = useState({
    email: "",
    nickname: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("authToken");

      const response = await axios.post(
        "https://bot-speaker.com/cards/admin/users",
        {
          email: formData.email,
          nickname: formData.nickname,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      onUserAdded(response.data); 
      setFormData({ email: "", nickname: "" });
      setShowSuccessModal(true); 
    } catch (err) {
      console.error("Error adding user:", err);
      setError(err.response?.data?.detail || t("Failed to add user."));
    } finally {
      setLoading(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    handleClose(); 
  };

  return (
    <>
      {/* Add User Modal */}
      <Modal show={show} onHide={handleClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>{t("addUser")}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="email">
              <Form.Label>{t("email")}</Form.Label>
              <Form.Control
                type="email"
                name="email"
                placeholder="e.g. user@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="nickname">
              <Form.Label>{t("nickname")}</Form.Label>
              <Form.Control
                type="text"
                name="nickname"
                placeholder="e.g. NewUser"
                value={formData.nickname}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <div className="d-flex justify-content-end">
              <Button
                variant="secondary"
                onClick={handleClose}
                className="me-2"
              >
                {t("cancel")}
              </Button>
              <Button variant="primary" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Spinner size="sm" animation="border" /> {t("adding")}...
                  </>
                ) : (
                  t("addUser")
                )}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Success modal */}
      <Modal show={showSuccessModal} onHide={handleSuccessClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>{t("addUser")}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>{t("userAdded")}</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={handleSuccessClose}>
            {t("ok")}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default AddUserForm;
