import React, { useContext } from "react";
import { Modal, Button } from "react-bootstrap";
import { LanguageContext } from "../context/LanguageContext";

const DeleteForm = ({ show, handleClose, handleConfirm }) => {
  const { t } = useContext(LanguageContext);

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>{t("deleteVcard")}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{t("confirmDeleteVcard")}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          {t("cancel")}
        </Button>
        <Button
          variant="danger"
          onClick={() => {
            handleConfirm();
            handleClose();
          }}
        >
          {t("delete")}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default DeleteForm;
