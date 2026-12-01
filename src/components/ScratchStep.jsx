import { useState } from "react";
import { CONFIG } from "../data/config";

const DEFAULT_CARDS = [
  {
    id: 1,
    tag: "Карточка 1",
    title: "За что я тебя обожаю",
    text: "За твои эмоции, смех и то, как рядом с тобой всё становится проще и теплее.",
  },
  {
    id: 2,
    tag: "Карточка 2",
    title: "Наше 7 декабря",
    text: "Пусть этот день запомнится нам надолго — мы только разгоняемся 💜",
  },
  {
    id: 3,
    tag: "Карточка 3",
    title: "Мы пройдем любые приграды вместе",
    text: "Любые проблемы не проблемы когда мы вместе зайка ✨",
  },
];

export const WishesScreen = ({ onNext }) => {
  const cards = CONFIG.wishesScreen?.cards ?? DEFAULT_CARDS;
  const [openedIds, setOpenedIds] = useState([]);

  const handleToggleCard = (id) => {
    setOpenedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const allOpened = cards.length > 0 && openedIds.length >= cards.length;

  return (
    <section className="stats-screen">
      <header className="glass-block stats-header">
        <span className="modal-greeting">Перед финалом 💌</span>
        <h1 className="stats-title">Открой 3 карточки</h1>
        <p className="stats-subtitle">
          Нажми на каждую карточку, чтобы открыть послание к 7 декабря.
        </p>
      </header>

      <div className="wishes-list">
        {cards.map((card, index) => {
          const isOpen = openedIds.includes(card.id);
          return (
            <button
              key={card.id}
              type="button"
              className={`glass-block wish-card ${isOpen ? "is-open" : ""}`}
              onClick={() => handleToggleCard(card.id)}
            >
              <div className="wish-card-top">
                <span className="wish-badge">
                  {card.tag || `Карточка ${index + 1}`}
                </span>
                <span className="wish-status">
                  {isOpen ? "Открыто 💜" : "Нажми, чтобы открыть"}
                </span>
              </div>

              {isOpen ? (
                <div className="wish-body">
                  <h2 className="wish-title">{card.title}</h2>
                  <p className="wish-text">{card.text}</p>
                </div>
              ) : (
                <div className="wish-locked">
                  <span className="wish-lock-icon">🎁</span>
                  <span className="wish-locked-label">Скрытое послание</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className={`modal-btn is-primary ${!allOpened ? "is-muted" : ""}`}
        onClick={onNext}
      >
        {allOpened
          ? "Перейти к мини-играм и тайм-коду ✨"
          : `Открой все карточки (${openedIds.length}/${cards.length})`}
      </button>
    </section>
  );
};