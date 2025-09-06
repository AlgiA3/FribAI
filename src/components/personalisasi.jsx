import React, { useState } from "react";
import "./Personalisasi.css";

const Personalization = ({ onComplete }) => {
  const [selectedBackground, setSelectedBackground] = useState("textures/room1.jpg");
  const [selectedCharacterName, setSelectedCharacterName] = useState("Jaka");
  const [hoveredCharacter, setHoveredCharacter] = useState(null);

  const characters = [
    {
      name: "Jaka",
      image: "image/jaka.png",
      description: "Santai, gaul, dan penuh empati",
    },
    {
      name: "Angel",
      image: "image/angel.png",
      description: "Ramah, hangat, dan perhatian",
    },
    {
      name: "Bu Sopia",
      image: "image/sopia.png",
      description: "Penyayang, sabar, dan suportif",
    },
    {
      name: "Pak Walid",
      image: "image/walid.png",
      description: "Bijak, humoris, dan peduli",
    },
  ];

  const handleSubmit = () => {
    if (typeof onComplete === "function") {
      onComplete({
        background: selectedBackground,
        characterName: selectedCharacterName,
      });
    }
  };

  return (
    <div className="personalization-screen">
      <h2 className="section-title">🧍 Pilih Karakter</h2>
      <div className="character-preview-group">
        {characters.map((char) => (
          <div
            key={char.name}
            className={`character-card ${selectedCharacterName === char.name ? "selected" : ""}`}
            onClick={() => setSelectedCharacterName(char.name)}
            onMouseEnter={() => setHoveredCharacter(char.name)}
            onMouseLeave={() => setHoveredCharacter(null)}
          >
            <img src={char.image} alt={char.name} className="character-image" />
            <p className="character-name">{char.name}</p>

            {hoveredCharacter === char.name && (
              <div className="character-tooltip">
                {char.description}
              </div>
            )}
          </div>
        ))}
      </div>

      <h2 className="section-title">🎨 Pilih Background</h2>
      <div className="background-preview-group">
        {["room1", "room2", "room3"].map((room) => {
          const path = `textures/${room}.jpg`;
          return (
            <img
              key={room}
              src={path}
              alt={room}
              className={`background-thumbnail ${
                selectedBackground === path ? "selected" : ""
              }`}
              onClick={() => setSelectedBackground(path)}
            />
          );
        })}
      </div>

      <button className="submit-button" onClick={handleSubmit}>
        Simpan dan Lanjutkan
      </button>
    </div>
  );
};

export default Personalization;
