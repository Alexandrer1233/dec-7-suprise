import { useState, useEffect } from "react";

const ESCAPE_PHRASES = [
  "Не понял ",
  "Зая",
  "Нельзя 💜",
  "Получишь ✨",
  "Жми главную кнопку!",
];

// Безопасные смещения внутри модалки (не задевают главную кнопку)
const SAFE_SPOTS = [
  { x: -85, y: -95 },
  { x: 85, y: -95 },
  { x: -85, y: 72 },
  { x: 85, y: 72 },
  { x: 0, y: -115 },
];

export const Modal = ({ content }) => {
  const [spotIndex, setSpotIndex] = useState(0);
  const [escapeCount, setEscapeCount] = useState(0);

  useEffect(() => {
    setSpotIndex(0);
    setEscapeCount(0);
  }, [content]);

  if (!content) return null;

  const { greeting, title, text, buttons = [], runawayLabel = "Нет" } = content;

  const activeSpot =
    escapeCount === 0 ? { x: 0, y: 0 } : SAFE_SPOTS[spotIndex % SAFE_SPOTS.length];

  const handleEscape = (e) => {
    if (e && e.cancelable) e.preventDefault();

    setSpotIndex((prev) => (prev + 1) % SAFE_SPOTS.length);
    setEscapeCount((prev) => prev + 1);
  };

  const currentRunawayText =
    escapeCount === 0
      ? runawayLabel
      : ESCAPE_PHRASES[(escapeCount - 1) % ESCAPE_PHRASES.length];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-top">
          {greeting && <span className="modal-greeting">{greeting}</span>}
        </div>

        {title && <h2 className="modal-title">{title}</h2>}
        {text && <p className="modal-text">{text}</p>}

        <div className="modal-actions">
          {buttons.map((btn, index) => (
            <button
              key={index}
              type="button"
              className={`modal-btn ${
                btn.variant === "secondary" ? "is-secondary" : "is-primary"
              }`}
              onClick={btn.onClick}
            >
              {btn.label}
            </button>
          ))}

          <button
            type="button"
            className="modal-btn is-secondary modal-runaway-btn"
            style={{
              transform: `translate3d(${activeSpot.x}px, ${activeSpot.y}px, 0)`,
            }}
            onMouseEnter={handleEscape}
            onTouchStart={handleEscape}
            onClick={handleEscape}
          >
            {currentRunawayText}
          </button>
        </div>
      </div>
    </div>
  );
};