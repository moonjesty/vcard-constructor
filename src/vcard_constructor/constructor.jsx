import React, { useState, useEffect, useContext } from "react";
import {
  Container,
  Row,
  Col,
  Form,
  Button,
  Accordion,
  Alert,
  Spinner,
} from "react-bootstrap";
import Header from "../components/Header";
import VcardPreview from "../components/vcardPreview";
import { LanguageContext } from "../context/LanguageContext";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  Instagram,
  Facebook,
  Linkedin,
  Telegram,
  Whatsapp,
  Globe,
} from "react-bootstrap-icons";

function Constructor() {
  const { t } = useContext(LanguageContext);
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const params = new URLSearchParams(location.search);
  const userIdFromAdmin = params.get("user_id");
  const cardIdFromAdmin = queryParams.get("card_id");
  const idToUse = id || cardIdFromAdmin;

  const cardId = id;
  const action = id === undefined ? "create" : "edit";

  const [vcard, setVcard] = useState(() => {
    const saved = false;
    return saved
      ? JSON.parse(saved)
      : {
          id: null,
          title: "My V-Card",
          slug: "",
          colorType: "one",
          primaryColor: "#70C2FF",
          secondaryColor: "#ef3bb9ff",
          fontColor: "#00000000",
          fontStyle: "Arial",
          image: "",
          name: "",
          surname: "",
          specialty: "",
          phones: [""],
          emails: [""],
          websites: [""],
          about: "",
          socials: [],
        };
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const fetchCurrentUser = async () => {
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

        if (!res.ok) {
          console.warn("Failed to fetch user data:", res.status);
          return;
        }

        const userData = await res.json();
        setCurrentUser(userData);
        setIsAdmin(userData.is_admin);
      } catch (err) {
        console.error("Error fetching user info:", err);
      }
    };

    fetchCurrentUser();
  }, [navigate]);

  useEffect(() => {
    localStorage.setItem("vcardFormData", JSON.stringify(vcard));
  }, [vcard]);

  const handleReset = () => {
    localStorage.removeItem("vcardFormData");
    setVcard({
      id: null,
      title: "My V-Card",
      slug: "",
      colorType: "one",
      primaryColor: "#70C2FF",
      secondaryColor: "#ef3bb9ff",
      fontColor: "#00000000",
      fontStyle: "Arial",
      image: "",
      name: "",
      surname: "",
      specialty: "",
      phones: [""],
      emails: [""],
      websites: [""],
      about: "",
      socials: [],
    });
  };

  const handleArrayChange = (field, index, value) => {
    const updated = [...vcard[field]];
    updated[index] = value;
    setVcard({ ...vcard, [field]: updated });
    if (errors[field]) setErrors({ ...errors, [field]: "" });
  };

  const addField = (field) => {
    setVcard({ ...vcard, [field]: [...vcard[field], ""] });
  };

  const removeField = (field, index) => {
    const updated = [...vcard[field]];
    if (updated.length > 1) {
      updated.splice(index, 1);
      setVcard({ ...vcard, [field]: updated });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setVcard({ ...vcard, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  };

  // add photo
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () =>
        setVcard({ ...vcard, image: reader.result, imageFile: file });
      reader.readAsDataURL(file);
    }
  };

  // remove photo
  const handleRemovePhoto = () => {
    setVcard({ ...vcard, image: "", imageFile: null });
    document.querySelector('input[type="file"]').value = null;
  };

  // Edit - load existing card
  useEffect(() => {
    if (!idToUse) return;

    const fetchCard = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("authToken");

        const response = await fetch(
          `https://bot-speaker.com/cards/business-cards/${idToUse}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to load card ${response.status}`);
        }

        const data = await response.json();

        let imageData = "";
        try {
          const imgResponse = await fetch(
            `https://bot-speaker.com/cards/business-cards/${idToUse}/image`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );

          if (imgResponse.ok) {
            const blob = await imgResponse.blob();
            imageData = URL.createObjectURL(blob); 
          }
        } catch (imgErr) {
          console.warn("Failed to fetch card image:", imgErr);
        }

        setVcard({
          id: data.id,
          user_id: data.user_id || data.owner_id,
          title: data.title || "",
          slug: data.slug || "",
          name: data.first_name || "",
          surname: data.last_name || "",
          specialty: data.specialty || "",
          phones: data.phone_numbers?.length
            ? data.phone_numbers.map((p) => p.value)
            : [""],
          emails: data.emails?.length ? data.emails.map((e) => e.value) : [""],
          websites: data.companies?.length
            ? data.companies.map((c) => c.value || "")
            : [""],
          about: data.description || "",
          primaryColor: data.background_color || "#70C2FF",
          fontStyle: data.text_style || "Arial",
          colorType: "one",
          socials:
            data.links?.map((l) => ({
              type: l.title || "website",
              value: l.url || "",
            })) || [],
          image: imageData, 
        });
      } catch (err) {
        setError("Failed to load card data");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCard();
  }, [idToUse]);

  const availableSocials = [
    { type: "instagram", label: "Instagram", icon: <Instagram /> },
    { type: "facebook", label: "Facebook", icon: <Facebook /> },
    { type: "linkedin", label: "LinkedIn", icon: <Linkedin /> },
    { type: "telegram", label: "Telegram", icon: <Telegram /> },
    { type: "whatsapp", label: "WhatsApp", icon: <Whatsapp /> },
    { type: "website", label: "My Website", icon: <Globe /> },
  ];

  const addSocial = (type) => {
    if (vcard.socials.find((s) => s.type === type)) return;
    const selected = availableSocials.find((s) => s.type === type);
    if (!selected) return;

    setVcard((prev) => ({
      ...prev,
      socials: [
        ...prev.socials,
        {
          type: selected.type,
          label: selected.label,
          value: "",
        },
      ],
    }));
  };

  const updateSocialValue = (index, value) => {
    const updated = [...vcard.socials];
    updated[index].value = value;
    setVcard({ ...vcard, socials: updated });
  };

  const removeSocial = (index) => {
    const updated = [...vcard.socials];
    updated.splice(index, 1);
    setVcard({ ...vcard, socials: updated });
  };

  const validateForm = () => {
    const newErrors = {};

    const safeTrim = (val) => (typeof val === "string" ? val.trim() : "");

    const getString = (field) => {
      const arr = vcard[field];
      if (!Array.isArray(arr) || arr.length === 0) return "";
      const val = arr[0];
      return typeof val === "string" ? val : val?.value || "";
    };

    const slugValue = safeTrim(vcard.slug);
    const nameValue = safeTrim(vcard.name);
    const surnameValue = safeTrim(vcard.surname);
    const specialtyValue = safeTrim(vcard.specialty);
    const phoneValue = safeTrim(getString("phones"));
    const emailValue = safeTrim(getString("emails"));
    const websiteValue = safeTrim(getString("websites"));

    if (!slugValue) {
      newErrors.slug = t("fieldRequired");
    } else if (!/^[a-zA-Z0-9-]+$/.test(slugValue)) {
      newErrors.slug = t("slugInvalid");
    } else if (slugValue.length < 3) {
      newErrors.slug = t("slugTooShort");
    } else if (slugValue.length > 25) {
      newErrors.slug = t("slugTooLong");
    }

    if (!nameValue) newErrors.name = t("fieldRequired");
    if (!surnameValue) newErrors.surname = t("fieldRequired");
    if (!specialtyValue) newErrors.specialty = t("fieldRequired");

    if (!phoneValue) {
      newErrors.phones = t("phoneRequired");
    } else if (!/^[\d+\-\s()]{5,20}$/.test(phoneValue)) {
      newErrors.phones = t("phoneInvalid");
    }

    if (!emailValue) {
      newErrors.emails = t("emailRequired");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      newErrors.emails = t("emailInvalid");
    }

    if (!websiteValue) {
      newErrors.websites = t("websiteRequired");
    } else if (!/^(http|https):\/\/[^\s]+$/.test(websiteValue)) {
      newErrors.websites = t("websiteInvalid");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Save changes
  const handleSave = async () => {
    setError("");

    if (!validateForm()) return;

    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");
      if (!token) {
        navigate("/authorization");
        return;
      }

      const payload = {
        title: vcard.title,
        slug: vcard.slug,
        first_name: vcard.name,
        last_name: vcard.surname,
        specialty: vcard.specialty || "",
        background_color: vcard.primaryColor,
        text_style: vcard.fontStyle,
        is_selected: false,
        description: vcard.about,
        emails: vcard.emails
          .filter((e) => e.trim() !== "")
          .map((e) => ({ value: e })),
        phone_numbers: vcard.phones
          .filter((p) => p.trim() !== "")
          .map((p) => ({ value: p })),
        companies: vcard.websites
          .filter((w) => w.trim() !== "")
          .map((w) => ({ name: "Website", value: w })),
        links: vcard.socials
          .filter((s) => s.value.trim() !== "")
          .map((s) => ({
            title: s.type,
            url: s.value,
            url_type: "WEBSITE",
          })),
        ...(userIdFromAdmin ? { user_id: parseInt(userIdFromAdmin) } : {}),
      };

      let endpoint = "https://bot-speaker.com/cards/business-cards";
      let method = "POST";

      if (action === "edit") {
        endpoint = `https://bot-speaker.com/cards/business-cards/${cardId}`;
        method = "PATCH";
      } else if (isAdmin && userIdFromAdmin) {
        endpoint = "https://bot-speaker.com/cards/admin/business-cards";
      }

      const cardResponse = await fetch(endpoint, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!cardResponse.ok)
        throw new Error(`Failed to save card: ${cardResponse.status}`);

      const savedCard = await cardResponse.json();
      const newCardId = savedCard.id || idToUse;

      if (vcard.imageFile) {
        const formData = new FormData();
        formData.append("image", vcard.imageFile);

        const imgResponse = await fetch(
          `https://bot-speaker.com/cards/business-cards/${newCardId}/image`,
          {
            method: "PATCH",
            headers: { Authorization: `Bearer ${token}` },
            body: formData,
          }
        );

        if (!imgResponse.ok)
          throw new Error(`Image upload failed: ${imgResponse.status}`);
      }

      // Redirect based on role
      if (isAdmin) {
        navigate("/admin");
      } else {
        navigate("/cabinet");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to save card. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center min-vh-100">
        <Spinner animation="border" />
      </Container>
    );
  }

  return (
    <Container fluid className="p-4">
      <Header />
      {error && <Alert variant="danger">{error}</Alert>}

      <Row className="position-relative">
        {/* Left sidebar */}
        <Col lg={8} md={12}>
          <h5 className="mb-4">{t(id ? "editVcard" : "createVcard")}</h5>
          {/* General Info */}
          <Accordion defaultActiveKey="0" className="mb-3">
            <Accordion.Item eventKey="0">
              <Accordion.Header>{t("generalInfo")}</Accordion.Header>
              <Accordion.Body>
                <Form.Group className="mb-3">
                  <Form.Label>{t("vcardTitle")}</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    placeholder="e.g. My V-Card"
                    value={vcard.title}
                    onChange={handleChange}
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>{t("slug")}</Form.Label>
                  <Form.Control
                    type="text"
                    name="slug"
                    placeholder="e.g. mycard"
                    value={vcard.slug}
                    onChange={handleChange}
                    isInvalid={errors.slug}
                  />
                  <Form.Control.Feedback type="invalid">
                    {t("invalidSlug")}
                  </Form.Control.Feedback>
                </Form.Group>
                {/*<Button variant="secondary">Generate QR-code</Button>*/}
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>

          {/* Design */}
          <Accordion className="mb-3">
            <Accordion.Item eventKey="0">
              <Accordion.Header>{t("design")}</Accordion.Header>
              <Accordion.Body>
                <Form.Group className="mb-3">
                  <Form.Check
                    inline
                    type="radio"
                    label={t("oneColor")}
                    name="colorType"
                    value="one"
                    checked={vcard.colorType === "one"}
                    onChange={handleChange}
                  />
                  {/*
                  <Form.Check
                    inline
                    type="radio"
                    label={t("gradient")}
                    name="colorType"
                    value="gradient"
                    checked={vcard.colorType === "gradient"}
                    onChange={handleChange}
                  />
                  */}
                </Form.Group>

                <Row className="mb-3">
                  <Col>
                    <Form.Label>{t("primaryColor")}</Form.Label>
                    <Form.Control
                      type="color"
                      name="primaryColor"
                      value={vcard.primaryColor}
                      onChange={handleChange}
                    />
                  </Col>
                  {/*}
                  {vcard.colorType === "gradient" && (
                    <Col>
                      <Form.Label>{t("secondaryColor")}</Form.Label>
                      <Form.Control
                        type="color"
                        name="secondaryColor"
                        value={vcard.secondaryColor}
                        onChange={handleChange}
                      />
                    </Col>
                  )}

                  */}
                </Row>

                <Row>
                  <Col>
                    <Form.Label>{t("fontStyle")}</Form.Label>
                    <Form.Select
                      name="fontStyle"
                      value={vcard.fontStyle}
                      onChange={handleChange}
                    >
                      <option>Arial</option>
                      <option>Calibri</option>
                      <option>Times New Roman</option>
                      <option>Verdana</option>
                      <option>Georgia</option>
                      <option>Trebuchet MS</option>
                      <option>Helvetica</option>
                      <option>Courier New</option>
                      <option>Lucida Sans</option>
                      <option>Montserrat</option>
                      <option>Open Sans</option>
                      <option>Lato</option>
                    </Form.Select>
                  </Col>
                </Row>
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>

          {/* Personal Info */}
          <Accordion defaultActiveKey="0" className="mb-3">
            <Accordion.Item eventKey="0">
              <Accordion.Header>{t("personalInfo")}</Accordion.Header>
              <Accordion.Body>
                <Form.Group className="mb-3">
                  <Form.Label>{t("uploadPhoto")}</Form.Label>
                  <div className="d-flex align-items-center gap-2">
                    <Form.Control
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                    {vcard.image && (
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={handleRemovePhoto}
                      >
                        {t("remove")}
                      </Button>
                    )}
                  </div>
                </Form.Group>

                <Row className="mb-3">
                  <Col>
                    <Form.Control
                      placeholder={t("name")}
                      name="name"
                      value={vcard.name}
                      onChange={handleChange}
                      isInvalid={!!errors.name}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.name}
                    </Form.Control.Feedback>
                  </Col>
                  <Col>
                    <Form.Control
                      placeholder={t("surname")}
                      name="surname"
                      value={vcard.surname}
                      onChange={handleChange}
                      isInvalid={!!errors.surname}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.surname}
                    </Form.Control.Feedback>
                  </Col>
                </Row>

                <Form.Group>
                  <Form.Control
                    placeholder={t("specialty")}
                    name="specialty"
                    value={vcard.specialty}
                    onChange={handleChange}
                    isInvalid={!!errors.specialty}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.specialty}
                  </Form.Control.Feedback>
                </Form.Group>
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>

          {/* Contact Details */}
          <Accordion className="mb-3">
            <Accordion.Item eventKey="1">
              <Accordion.Header>{t("contactDetails")}</Accordion.Header>
              <Accordion.Body>
                <Form.Label>{t("phones")}</Form.Label>
                {vcard.phones.map((phone, index) => (
                  <div key={index} className="d-flex mb-2 gap-2">
                    <Form.Control
                      placeholder={t("phone")}
                      value={phone}
                      onChange={(e) =>
                        handleArrayChange("phones", index, e.target.value)
                      }
                      isInvalid={!!errors.phones}
                    />
                    <Button
                      variant="outline-secondary"
                      onClick={() => addField("phones")}
                    >
                      +
                    </Button>
                    <Button
                      variant="outline-danger"
                      onClick={() => removeField("phones", index)}
                    >
                      –
                    </Button>
                  </div>
                ))}
                {errors.phones && (
                  <div className="text-danger small">{errors.phones}</div>
                )}

                <Form.Label>{t("emails")}</Form.Label>
                {vcard.emails.map((email, index) => (
                  <div key={index} className="d-flex mb-2 gap-2">
                    <Form.Control
                      placeholder={t("email")}
                      value={email}
                      onChange={(e) =>
                        handleArrayChange("emails", index, e.target.value)
                      }
                      isInvalid={!!errors.emails}
                    />
                    <Button
                      variant="outline-secondary"
                      onClick={() => addField("emails")}
                    >
                      +
                    </Button>
                    <Button
                      variant="outline-danger"
                      onClick={() => removeField("emails", index)}
                    >
                      –
                    </Button>
                  </div>
                ))}
                {errors.emails && (
                  <div className="text-danger small">{errors.emails}</div>
                )}

                <Form.Label>{t("websites")}</Form.Label>
                {vcard.websites.map((site, index) => (
                  <div key={index} className="d-flex mb-2 gap-2">
                    <Form.Control
                      placeholder={t("website")}
                      value={site}
                      onChange={(e) =>
                        handleArrayChange("websites", index, e.target.value)
                      }
                      isInvalid={!!errors.websites}
                    />
                    <Button
                      variant="outline-secondary"
                      onClick={() => addField("websites")}
                    >
                      +
                    </Button>
                    <Button
                      variant="outline-danger"
                      onClick={() => removeField("websites", index)}
                    >
                      –
                    </Button>
                  </div>
                ))}
                {errors.websites && (
                  <div className="text-danger small">{errors.websites}</div>
                )}

                <Form.Label>{t("about")}</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="about"
                  value={vcard.about}
                  onChange={handleChange}
                />
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>

          {/* Social media */}
          <Accordion className="mb-3">
            <Accordion.Item eventKey="2">
              <Accordion.Header>{t("socialMedia")}</Accordion.Header>
              <Accordion.Body>
                <div className="d-flex gap-3 mb-3 flex-wrap">
                  {availableSocials.map((s) => (
                    <Button
                      key={s.type}
                      variant="outline-primary"
                      size="sm"
                      onClick={() => addSocial(s.type)}
                    >
                      {s.icon} {s.label}
                    </Button>
                  ))}
                </div>

                {vcard.socials.map((social, index) => {
                  const iconMap = {
                    instagram: <Instagram />,
                    facebook: <Facebook />,
                    linkedin: <Linkedin />,
                    telegram: <Telegram />,
                    whatsapp: <Whatsapp />,
                    website: <Globe />,
                  };
                  return (
                    <div
                      key={index}
                      className="d-flex mb-2 gap-2 align-items-center"
                    >
                      <span style={{ width: "25px" }}>
                        {iconMap[social.type] || <Globe />}
                      </span>
                      <Form.Control
                        placeholder={t("enterSocialLink").replace(
                          "{{label}}",
                          social.label
                        )}
                        value={social.value}
                        onChange={(e) =>
                          updateSocialValue(index, e.target.value)
                        }
                      />
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => removeSocial(index)}
                      >
                        –
                      </Button>
                    </div>
                  );
                })}
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>
        </Col>

        {/* Right Side - Preview */}
        <Col
          md={4}
          className="d-flex flex-column align-items-center"
          style={{ overflow: "visible" }}
        >
          <div
            style={{
              position: "sticky",
              top: 16,
              zIndex: 5,
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <h4 className="mb-0">{t("preview")}</h4>
            <div className="d-flex flex-column align-items-center justify-content-center">
              <VcardPreview vcard={vcard} />
            </div>

            <Button
              className="mt-0"
              variant="primary"
              onClick={handleSave}
              disabled={loading}
              style={{
                width: "40%",
                padding: "12px 0",
                fontSize: "1.1rem",
                borderRadius: "10px",
                border: "2px solid #bdbfc2ff",
              }}
            >
              {loading ? t("saving") : t("save")}
            </Button>

            <Button
              className="mt-2"
              variant="outline-danger"
              onClick={handleReset}
              style={{
                width: "40%",
                padding: "10px 0",
                fontSize: "1rem",
                borderRadius: "10px",
              }}
            >
              {t("resetForm") || "Reset Form"}
            </Button>
          </div>
        </Col>
      </Row>
    </Container>
  );
}

export default Constructor;
