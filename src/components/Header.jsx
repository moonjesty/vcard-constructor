import React, { useContext, useState, useEffect } from "react";
import { Row, Col, Button, Modal, Dropdown } from "react-bootstrap";
import { FaMoon, FaSun, FaSignOutAlt, FaHome } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import logo from "../img/logo.png";

function Header() {
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [user, setUser] = useState("");
  const [role, setRole] = useState("");
  const navigate = useNavigate();
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { language, changeLanguage, t } = useContext(LanguageContext);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        navigate("/authorization");
        return;
      }

      try {
        const res = await fetch("https://bot-speaker.com/cards/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401) {
          localStorage.removeItem("authToken");
          navigate("/authorization");
          return;
        }

        const data = await res.json();
        setUser(data.nickname || data.email || "User");
        setRole(data.role || data.is_admin ? "admin" : "user");
      } catch (err) {
        console.error("Failed to fetch user:", err);
        setUser("User");
        setRole("user");
      }
    };

    fetchUser();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    setShowLogoutModal(false);
    navigate("/authorization");
  };

  const goHome = () => {
    if (role === "admin") {
      navigate("/admin");
    } else {
      navigate("/cabinet");
    }
  };


  return (
    <>
      <div
        className="d-flex justify-content-between align-items-center mb-3 px-2"
        style={{ gap: "10px", flexWrap: "wrap", minWidth: "380px", width: "100%" }}
      >
        <div className="d-flex align-items-center">
          <Button variant="light" onClick={goHome} title={t("home")}>
            <img src={logo} alt="Home" style={{ width: 45, height: 35 }} />
          </Button>
        </div>

        <div
          className="d-flex align-items-center"
          style={{ gap: "10px", flexWrap: "wrap" }}
        >
          <Button variant="light" onClick={toggleTheme}>
            {theme === "light" ? <FaMoon /> : <FaSun />}
          </Button>

          <Dropdown>
            <Dropdown.Toggle variant="light">
              🌐 {language.toUpperCase()}
            </Dropdown.Toggle>

            <Dropdown.Menu align="end" >
              <Dropdown.Item onClick={() => changeLanguage("pl")}>
                Polski
              </Dropdown.Item>
              <Dropdown.Item onClick={() => changeLanguage("en")}>
                English
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>

          <Button variant="dark" onClick={() => setShowLogoutModal(true)}>
            <FaSignOutAlt /> {t("logout")}
          </Button>
        </div>
      </div>

      <hr />

      {/* Logout confirmation modal */}
      <Modal
        show={showLogoutModal}
        onHide={() => setShowLogoutModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>{t("confirmLogout")}</Modal.Title>
        </Modal.Header>
        <Modal.Body>{t("areYouSure")}</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowLogoutModal(false)}>
            {t("cancel")}
          </Button>
          <Button variant="dark" onClick={handleLogout}>
            {t("logout")}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default Header;
