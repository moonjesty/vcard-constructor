import React, { useContext } from "react";
import { Modal, Button } from "react-bootstrap";
import { LanguageContext } from "../context/LanguageContext";

function LimitForm({ show, handleClose }) {
  const { t } = useContext(LanguageContext);
  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>{t("limitTitle")}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>{t("limitMessage")}</p>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="dark" onClick={handleClose}>
          {t("ok")}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default LimitForm;
