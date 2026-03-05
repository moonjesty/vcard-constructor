import React, { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import {
  TelephoneFill,
  EnvelopeFill,
  Globe,
  InfoCircle,
  Instagram,
  Facebook,
  Linkedin,
} from "react-bootstrap-icons";
import { Spinner, Alert } from "react-bootstrap";
import CardImage from "../components/CardImage";
import { LanguageContext } from "../context/LanguageContext";

const Vcard = () => {
  const {t} = useContext(LanguageContext);
  const { slug } = useParams();
  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCard = async () => {
      try {
        const res = await axios.get(
          `https://bot-speaker.com/cards/business-cards/public/${slug}`
        );
        setCard(res.data);
        console.log("API response:", res.data);
      } catch (err) {
        console.error("Error fetching V-Card:", err);
        setError("Failed to load the V-Card.");
      } finally {
        setLoading(false);
      }
    };
    fetchCard();
  }, [slug]);

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <Spinner animation="border" variant="primary" />
      </div>
    );

  if (error)
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <Alert variant="danger">{error}</Alert>
      </div>
    );

  if (!card)
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <Alert variant="warning">V-Card not found.</Alert>
      </div>
    );

  return (
    <div className="vcard-public-page d-flex justify-content-center align-items-center min-vh-100 py-3 py-md-5">
      <div
        className="card shadow rounded-4 overflow-hidden w-100"
        style={{
          width: "100%",
          maxWidth: "400px",
          backgroundColor: "#f8f9fa",
          color: "#000",
          fontFamily: card.text_style || "sans-serif",
        }}
      >
        {/* Header */}
        <div
          className="text-center p-4"
          style={{ backgroundColor: card.background_color }}
        >
          <div
            className="mx-auto mb-3"
            style={{ width: "140px", height: "140px" }}
          >
            <CardImage
              cardId={card.id}
              backgroundColor={card.background_color}
              size="public"
            />
          </div>

          <h5 className="mt-3 mb-0 fw-bold">
            {card.first_name || t("name")} {card.last_name || t("surname")}
          </h5>
          <p className="text-muted small">{card.specialty || t("specialty")}</p>
        </div>

        {/* Actions */}
        <div className="d-flex text-center border-bottom flex-wrap">
          {card.phone_numbers && card.phone_numbers.length > 0 && (
            <div className="flex-fill py-3 border-end">
              <a
                href={`tel:${card.phone_numbers[0].value}`}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <TelephoneFill size={20} />
                <br />
                <small>{t("call")}</small>
              </a>
            </div>
          )}

          {card.emails &&
            card.emails.map((email, index) => (
              <div className="flex-fill py-3" key={index}>
                <a
                  href={`mailto:${email.value}`}
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <EnvelopeFill size={20} />
                  <br />
                  <small>{t("email")}</small>
                </a>
              </div>
            ))}
        </div>

        {/* Info */}
        <div className="card-body small">
          {card.phone_numbers &&
            card.phone_numbers.map((phone, index) => (
              <div className="d-flex mb-3" key={`phone-${index}`}>
                <TelephoneFill className="me-2 text-muted" />
                <div>
                  <p className="mb-0 fw-bold">{t("phone")}</p>
                  <p className="mb-0 text-muted">{phone.value}</p>
                </div>
              </div>
            ))}

          {card.emails &&
            card.emails.map((email, index) => (
              <div className="d-flex mb-3" key={`email-${index}`}>
                <EnvelopeFill className="me-2 text-muted" />
                <div>
                  <p className="mb-0 fw-bold">{t("email")}</p>
                  <p className="mb-0 text-muted">{email.value}</p>
                </div>
              </div>
            ))}

          {card.companies &&
            card.companies.map((company, index) => (
              <div className="d-flex mb-3" key={`company-${index}`}>
                <Globe className="me-2 text-muted" />
                <div>
                  <p className="mb-0 fw-bold">{company.name}</p>
                  <a
                    href={company.value}
                    target="_blank"
                    rel="noreferrer"
                    className="text-muted"
                  >
                    {company.value}
                  </a>
                </div>
              </div>
            ))}

          {card.description && (
            <div className="d-flex mb-3">
              <InfoCircle className="me-2 text-muted" />
              <div>
                <p className="mb-0 fw-bold">{t("about")}</p>
                <p className="text-muted">{card.description}</p>
              </div>
            </div>
          )}

          {/* Social links */}
          {Array.isArray(card.links) && card.links.length > 0 && (
            <>
              <hr />
              {card.links.map((link, index) => {
                const type = link.title ? link.title.toLowerCase() : "";
                const value = link.url || "";

                const iconMap = {
                  instagram: Instagram,
                  facebook: Facebook,
                  linkedin: Linkedin,
                  telegram: require("react-bootstrap-icons").Telegram,
                  whatsapp: require("react-bootstrap-icons").Whatsapp,
                  website: Globe,
                };

                const Icon = iconMap[type] || Globe;

                const href =
                  value.startsWith("http") || value.startsWith("www")
                    ? value
                    : type === "telegram"
                    ? `https://t.me/${value.replace("@", "")}`
                    : type === "instagram"
                    ? `https://instagram.com/${value.replace("@", "")}`
                    : type === "facebook"
                    ? `https://facebook.com/${value.replace("@", "")}`
                    : value;

                return (
                  <div className="d-flex align-items-center mb-3" key={index}>
                    <Icon className="me-2 text-muted" />
                    <div>
                      <p className="mb-0 fw-bold text-capitalize">
                        {type || "Link"}
                      </p>
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          className="text-muted mb-0"
                        >
                          {value}
                        </a>
                      ) : (
                        <p className="mb-0 text-muted">{value}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Vcard;
