import React, { useState, useEffect } from "react";

const CardImage = ({ cardId, backgroundColor, size = "user" }) => {
  const [imgUrl, setImgUrl] = useState(null);

  const sizeConfig = {
    user: { width: "100%", height: "120px", borderRadius: "8px" },
    admin: { width: "100%", height: "120px", borderRadius: "8px" },
    public: { width: "140px", height: "140px", borderRadius: "50%" },
  };

  useEffect(() => {
    let isMounted = true; 
    let objectUrl = null;

    const fetchImage = async () => {
      const token = localStorage.getItem("authToken");
      try {
        const res = await fetch(
          `https://bot-speaker.com/cards/business-cards/${cardId}/image`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (!res.ok) {
          if (res.status !== 404)
            console.warn(`Image fetch failed with status: ${res.status}`);
          if (isMounted) setImgUrl(null);
          return;
        }

        const blob = await res.blob();
        objectUrl = URL.createObjectURL(blob);
        if (isMounted) setImgUrl(objectUrl);
      } catch (err) {
        console.error("Error fetching card image:", err);
        if (isMounted) setImgUrl(null);
      }
    };

    fetchImage();

    return () => {
      isMounted = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [cardId]); // 🔹 imgUrl больше не в зависимостях!

  const { width, height, borderRadius } = sizeConfig[size];

  return (
    <div
      style={{
        width,
        height,
        borderRadius,
        backgroundColor: backgroundColor || "#f8f9fa",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {imgUrl ? (
        <img
          src={imgUrl}
          alt="V-Card"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            position: "absolute",
            top: 0,
            left: 0,
            borderRadius,
          }}
        />
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={size === "public" ? "60" : "40"}
          height={size === "public" ? "60" : "40"}
          fill="#b5b5b5"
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
  );
};

export default CardImage;
