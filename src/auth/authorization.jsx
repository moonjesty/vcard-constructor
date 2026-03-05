import React, { useState, useContext } from "react";
import {
  Container,
  Row,
  Col,
  Form,
  Button,
  Card,
  Alert,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { LanguageContext } from "../context/LanguageContext"; 

function Authorization() {
  const { t } = useContext(LanguageContext); 
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = t("fieldRequired");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t("invalidEmail");
    }

    if (!formData.password.trim()) {
      newErrors.password = t("fieldRequired");
    } else if (formData.password.length < 6) {
      newErrors.password =
        t("invalidPassword") || "Password must be at least 6 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await fetch(
        "https://bot-speaker.com/cards/users/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSuccessMessage(t("successLogin") || "Successfully logged in!");

        // Сохраняем токен
        localStorage.setItem("authToken", data.access_token);

        // Запрашиваем данные текущего пользователя
        const userResponse = await fetch(
          "https://bot-speaker.com/cards/users/me",
          {
            headers: {
              Authorization: `Bearer ${data.access_token}`,
            },
          }
        );

        if (userResponse.ok) {
          const userData = await userResponse.json();

          // Проверяем флаг is_admin
          if (userData.is_admin) {
            navigate("/admin");
          } else {
            navigate("/cabinet");
          }
        } else {
          setErrorMessage(
            t("userFetchError") ||
              "Failed to load user data. Please try again later."
          );
        }
      } else if (response.status === 422) {
        const error = await response.json();
        setErrorMessage(
          `${t("validationError") || "Validation error"}: ${
            error.detail?.[0]?.msg || ""
          }`
        );
      } else if (response.status === 401) {
        setErrorMessage(
          t("incorrectEmailOrPassword") || "Incorrect email or password."
        );
      } else {
        setErrorMessage(
          `${t("unexpectedError") || "Unexpected error"}: ${response.status}`
        );
      }
    } catch (error) {
      console.error("Login error:", error);
      setErrorMessage(
        t("networkError") || "Network or server error. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };


  return (
    <Container
      className={`d-flex justify-content-center align-items-center min-vh-100 ${
        document.body.getAttribute("data-theme") === "dark"
          ? "bg-dark"
          : "bg-light"
      }`}
    >
      <Row className="w-100">
        <Col md={{ span: 6, offset: 3 }}>
          <Card className="p-4 shadow">
            <h3 className="text-center mb-4">{t("login") || "Log in"}</h3>

            {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}
            {successMessage && (
              <Alert variant="success">{successMessage}</Alert>
            )}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3" controlId="email">
                <Form.Label>{t("email")}</Form.Label>
                <Form.Control
                  type="email"
                  placeholder={t("enterEmail") || "e.g. user@example.com"}
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  isInvalid={!!errors.email}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.email}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3" controlId="password">
                <Form.Label>{t("password")}</Form.Label>
                <Form.Control
                  type="password"
                  placeholder={t("enterPassword") || "Enter your password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  isInvalid={!!errors.password}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.password}
                </Form.Control.Feedback>
              </Form.Group>

              <div className="d-grid">
                <Button variant="primary" type="submit" disabled={loading}>
                  {loading
                    ? t("submitting") || "Submitting..."
                    : t("login") || "Log in"}
                </Button>
              </div>
            </Form>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Authorization;
