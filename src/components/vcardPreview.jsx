import React, { useContext } from "react";
import {
  TelephoneFill,
  EnvelopeFill,
  Globe,
  InfoCircle,
  Instagram,
  Facebook,
  Linkedin,
  Telegram,
  Whatsapp,
} from "react-bootstrap-icons";
import { LanguageContext } from "../context/LanguageContext";

const VcardPreview = ({ vcard }) => {
  const { t } = useContext(LanguageContext);

  const phones = Array.isArray(vcard.phones) ? vcard.phones : [];
  const emails = Array.isArray(vcard.emails) ? vcard.emails : [];
  const websites = Array.isArray(vcard.websites) ? vcard.websites : [];
  const socials = Array.isArray(vcard.socials) ? vcard.socials : [];

  const getValue = (val) => {
    if (!val) return "";
    return typeof val === "string" ? val : val.value || "";
  };

  const iconMap = {
    instagram: <Instagram className="me-2 text-muted" />,
    facebook: <Facebook className="me-2 text-muted" />,
    linkedin: <Linkedin className="me-2 text-muted" />,
    telegram: <Telegram className="me-2 text-muted" />,
    whatsapp: <Whatsapp className="me-2 text-muted" />,
    website: <Globe className="me-2 text-muted" />,
  };

  return (
    <div
      className="vcard-preview-wrapper d-flex justify-content-center align-items-start"
      style={{
        top: "80px",
        height: "calc(100vh - 100px)",
        padding: "10px",
      }}
    >
      <div
        className="shadow-lg rounded-4 overflow-hidden"
        style={{
          width: "350px",
          height: "550px",
          display: "flex",
          flexDirection: "column",
          fontFamily: vcard.fontStyle,
          color: vcard.fontColor,
          backgroundColor: "#fff",
        }}
      >
        {/* Header */}
        <div
          className="text-center p-4"
          style={{
            background:
              vcard.colorType === "gradient"
                ? `linear-gradient(135deg, ${vcard.primaryColor}, ${vcard.secondaryColor})`
                : vcard.primaryColor,
            color: "#000",
          }}
        >
          <div
            className="rounded-circle bg-light d-flex align-items-center justify-content-center mx-auto overflow-hidden"
            style={{ width: "100px", height: "100px" }}
          >
            {vcard.image ? (
              <img
                src={vcard.image || ""}
                alt="avatar"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="50"
                height="50"
                fill="purple"
                className="bi bi-person"
                viewBox="0 0 16 16"
              >
                <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" />
                <path
                  fillRule="evenodd"
                  d="M8 9a5 5 0 0 0-5 5v.5a.5.5 0 0 0 .5.5h9a.5.5 0 0 0 .5-.5V14a5 5 0 0 0-5-5zm-4 5a4 4 0 0 1 8 0H4z"
                />
              </svg>
            )}
          </div>
          <h5 className="mt-3 mb-0 fw-bold">
            {vcard.name || t("name")} {vcard.surname || t("surname")}
          </h5>
          <p className="text-muted small mb-0">
            {vcard.specialty || t("specialty")}
          </p>
        </div>

        {/* Actions */}
        <div
          className="d-flex text-center border-bottom flex-wrap bg-white"
          style={{ color: "#000" }}
        >
          <div className="flex-fill py-3 border-end">
            <TelephoneFill size={20} />
            <br />
            <small>{t("call")}</small>
          </div>
          <div className="flex-fill py-3">
            <EnvelopeFill size={20} />
            <br />
            <small>{t("email")}</small>
          </div>
        </div>

        {/* Info */}
        <div
          className="card-body small"
          style={{
            flex: 1,
            overflowY: "auto",
            scrollbarWidth: "thin",
            scrollbarColor: "#ccc transparent",
            color: "#000",
            padding: "10px",
          }}
        >
          {/* Phones */}
          {phones.map((phone, index) => (
            <div
              className="d-flex align-items-center mb-3"
              key={`phone-${index}`}
            >
              <TelephoneFill className="me-2 text-muted" />
              <div>
                <p className="mb-0 fw-bold">{t("phone")}</p>
                <p className="mb-0 text-muted">{getValue(phone)}</p>
              </div>
            </div>
          ))}

          {/* Emails */}
          {emails.map((email, index) => (
            <div
              className="d-flex align-items-center mb-3"
              key={`email-${index}`}
            >
              <EnvelopeFill className="me-2 text-muted" />
              <div>
                <p className="mb-0 fw-bold">{t("email")}</p>
                <p className="mb-0 text-muted">{getValue(email)}</p>
              </div>
            </div>
          ))}

          {/* Websites */}
          {websites.map((site, index) => (
            <div
              className="d-flex align-items-center mb-3"
              key={`website-${index}`}
            >
              <Globe className="me-2 text-muted" />
              <div>
                <p className="mb-0 fw-bold">{t("website")}</p>
                <a
                  href={getValue(site)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted"
                >
                  {getValue(site)}
                </a>
              </div>
            </div>
          ))}

          {/* About */}
          {vcard.about && (
            <div className="d-flex align-items-start mb-3">
              <InfoCircle className="me-2 text-muted mt-1" />
              <div>
                <p className="mb-0 fw-bold">{t("about")}</p>
                <p className="text-muted mb-0">{vcard.about}</p>
              </div>
            </div>
          )}

          {/* Socials */}
          {socials.length > 0 && <hr />}
          {socials.map((social, index) => (
            <div key={index} className="d-flex align-items-center mb-3">
              {iconMap[social.type] || <Globe className="me-2 text-muted" />}
              <div>
                <p className="mb-0 fw-bold text-capitalize">{social.type}</p>
                <p className="mb-0 text-muted">{getValue(social.value)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VcardPreview;
