import React, { useContext } from "react";
import { Modal, Button } from "react-bootstrap";
import { LanguageContext } from "../context/LanguageContext";

function PreviewWarningModal({ show, handleClose, message }) {
    const { t } = useContext(LanguageContext);
  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>{t("warning")}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>{t("previewMessage")}</p>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="primary" onClick={handleClose}>
          {t("ok")}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default PreviewWarningModal;
