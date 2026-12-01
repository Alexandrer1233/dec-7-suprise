import { useState, useEffect, useRef } from "react";
import { CONFIG } from "../data/config";

const PAIR_SYMBOLS = ["🎬", "💋", "🫂", "🌸", "✨", "🥰"];

function createShuffledDeck() {
  const doubled = [...PAIR_SYMBOLS, ...PAIR_SYMBOLS].map((symbol, idx) => ({
    uid: `${idx}-${symbol}`,
    symbol,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export const QuestScreen = ({ onRestart }) => {
  const quest = CONFIG.questScreen;
  const [currentGame, setCurrentGame] = useState(0); // 0, 1, 2
  const [unlocked, setUnlocked] = useState([false, false, false]);

  // Игра 1: Поймать 10 сердечек
  const [heartsCaught, setHeartsCaught] = useState(0);
  const [fallingItem, setFallingItem] = useState({
    id: 1,
    emoji: "💜",
    left: 45,
    isBad: false,
  });

  // Игра 2: Пары (3x4)
  const [deck] = useState(() => createShuffledDeck());
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);

  // Игра 3: Зарядить сердце до 100%
  const [charge, setCharge] = useState(0);
  const [floatingWord, setFloatingWord] = useState("");

  // Ввод тайм-кода и финал
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [revealClip, setRevealClip] = useState(false);

  const videoRef = useRef(null);

  const allGamesDone = unlocked.every(Boolean);

  const openVideoFullscreen = async (videoEl) => {
    if (!videoEl) return;

    try {
      videoEl.currentTime = 0;
      await videoEl.play().catch(() => {});

      if (videoEl.requestFullscreen) {
        await videoEl.requestFullscreen().catch(() => {});
      } else if (videoEl.webkitRequestFullscreen) {
        videoEl.webkitRequestFullscreen();
      } else if (videoEl.webkitEnterFullscreen) {
        videoEl.webkitEnterFullscreen();
      }
    } catch {
      // Если браузер заблокировал фуллскрин, видео всё равно останется на экране в плеере
    }
  };

  useEffect(() => {
    if (!revealClip) return;

    const timer = setTimeout(() => {
      openVideoFullscreen(videoRef.current);
    }, 60);

    return () => clearTimeout(timer);
  }, [revealClip]);

  const handleReplayVideo = () => {
    openVideoFullscreen(videoRef.current);
  };

  const markGameDone = (index) => {
    setUnlocked((prev) => {
      if (prev[index]) return prev;
      const next = [...prev];
      next[index] = true;
      return next;
    });
  };

  // Цикл падающих предметов для Игры 1
  useEffect(() => {
    if (currentGame !== 0 || unlocked[0]) return;

    const interval = setInterval(() => {
      const isBad = Math.random() < 0.22;
      const goodEmojis = ["💜", "💋", "💖"];
      setFallingItem((prev) => ({
        id: prev.id + 1,
        emoji: isBad
          ? "⏰"
          : goodEmojis[Math.floor(Math.random() * goodEmojis.length)],
        left: 14 + Math.floor(Math.random() * 70),
        isBad,
      }));
    }, 1050);

    return () => clearInterval(interval);
  }, [currentGame, unlocked]);

  const handleCatchItem = () => {
    if (unlocked[0]) return;
    if (fallingItem.isBad) {
      setHeartsCaught((prev) => Math.max(0, prev - 1));
      return;
    }
    setHeartsCaught((prev) => {
      const next = prev + 1;
      if (next >= 10) {
        markGameDone(0);
      }
      return Math.min(10, next);
    });
  };

  // Логика Игры 2: поиск пар
  const handleCardFlip = (idx) => {
    if (unlocked[1]) return;
    if (flipped.length === 2 || flipped.includes(idx) || matched.includes(idx)) {
      return;
    }

    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const [first, second] = nextFlipped;
      if (deck[first].symbol === deck[second].symbol) {
        const nextMatched = [...matched, first, second];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === deck.length) {
          markGameDone(1);
        }
      } else {
        setTimeout(() => setFlipped([]), 550);
      }
    }
  };

  // Логика Игры 3: зарядка сердца
  const handleChargeTap = () => {
    if (unlocked[2]) return;
    const words = CONFIG.statsScreen?.sweetWords ?? ["Люблю 💜", "Солнышко ✨"];
    setFloatingWord(words[Math.floor(Math.random() * words.length)]);
    setCharge((prev) => {
      const next = Math.min(100, prev + 10);
      if (next >= 100) {
        markGameDone(2);
      }
      return next;
    });
  };

  const handleCheckCode = (e) => {
    e.preventDefault();
    const clean = codeInput.trim();
    if (quest.acceptedCodes.includes(clean)) {
      setCodeError("");
      setRevealClip(true);
    } else {
      setCodeError(`Попробуй ввести тайм-код в формате ${quest.targetCode}`);
    }
  };

  return (
    <section className="stats-screen">
      {/* Табло собранного тайм-кода */}
      <div className="glass-block quest-code-panel">
        <span className="modal-greeting">Квест к подарку ✨</span>
        <h1 className="stats-title">Собери код</h1>
        <p className="stats-subtitle">
          "Пройди 3 мини-игры, чтобы открыть секретный код».
        </p>

        <div className="code-slots">
          {quest.parts.map((part, idx) => (
            <div
              key={idx}
              className={`code-slot ${unlocked[idx] ? "is-unlocked" : ""}`}
            >
              {unlocked[idx] ? part : "??"}
            </div>
          ))}
        </div>

        {/* Переключатель мини-игр */}
        <div className="mini-tabs">
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              type="button"
              className={`mini-tab ${currentGame === idx ? "is-active" : ""} ${
                unlocked[idx] ? "is-done" : ""
              }`}
              onClick={() => setCurrentGame(idx)}
            >
              Игра {idx + 1} {unlocked[idx] ? "✓" : ""}
            </button>
          ))}
        </div>
      </div>

      {/* Активная мини-игра */}
      {!revealClip && (
        <div className="glass-block mini-game-card">
          {currentGame === 0 && (
            <>
              <h2 className="section-heading">
                1. Поймай 10 сердечек ({heartsCaught}/10)
              </h2>
              <p className="mini-hint">
                Тапай по сердечкам и поцелуям, не задевай будильник ⏰.
              </p>
              <div className="catch-arena">
                <button
                  key={fallingItem.id}
                  type="button"
                  className="falling-target"
                  style={{ left: `${fallingItem.left}%` }}
                  onPointerDown={handleCatchItem}
                >
                  {fallingItem.emoji}
                </button>
              </div>
              {unlocked[0] && (
                <button
                  type="button"
                  className="modal-btn is-primary mini-next"
                  onClick={() => setCurrentGame(1)}
                >
                  Открыта цифра «{quest.parts[0]}» → Ко 2-й игре
                </button>
              )}
            </>
          )}

          {currentGame === 1 && (
            <>
              <h2 className="section-heading">
                2. Найди все пары ({matched.length / 2}/{PAIR_SYMBOLS.length})
              </h2>
              <p className="mini-hint">
                Открывай карточки и находи одинаковые символы.
              </p>
              <div className="pairs-grid">
                {deck.map((card, idx) => {
                  const isOpen = flipped.includes(idx) || matched.includes(idx);
                  return (
                    <button
                      key={card.uid}
                      type="button"
                      className={`pair-card ${isOpen ? "is-open" : ""} ${
                        matched.includes(idx) ? "is-matched" : ""
                      }`}
                      onClick={() => handleCardFlip(idx)}
                    >
                      {isOpen ? card.symbol : "💜"}
                    </button>
                  );
                })}
              </div>
              {unlocked[1] && (
                <button
                  type="button"
                  className="modal-btn is-primary mini-next"
                  onClick={() => setCurrentGame(2)}
                >
                  Открыты цифры «{quest.parts[1]}» → К 3-й игре
                </button>
              )}
            </>
          )}

          {currentGame === 2 && (
            <>
              <h2 className="section-heading">
                3. Заряди сердце любви ({charge}%)
              </h2>
              <p className="mini-hint">
                Жми на сердце быстрее, чтобы заполнить шкалу до 100%!
              </p>
              <div className="charge-wrap">
                {floatingWord && (
                  <div key={`${charge}-${floatingWord}`} className="charge-word">
                    {floatingWord}
                  </div>
                )}
                <button
                  type="button"
                  className="charge-heart-btn"
                  onPointerDown={handleChargeTap}
                >
                  💖
                </button>
                <div className="charge-bar">
                  <div
                    className="charge-bar-fill"
                    style={{ width: `${charge}%` }}
                  />
                </div>
              </div>
              {unlocked[2] && !allGamesDone && (
                <p className="mini-hint">Часть «{quest.parts[2]}» открыта!</p>
              )}
            </>
          )}
        </div>
      )}

      {/* Поле ввода тайм-кода после прохождения игр */}
      {allGamesDone && !revealClip && (
        <form className="glass-block code-form" onSubmit={handleCheckCode}>
          <h2 className="section-heading">Тайм-код разблокирован!</h2>
          <p className="mini-hint">
            Введи собранный тайм-код, чтобы открыть сцену из «{quest.movieTitle}»:
          </p>
          <input
            type="text"
            className="code-input"
            placeholder={quest.targetCode}
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
          />
          {codeError && <p className="code-error">{codeError}</p>}
          <button type="submit" className="modal-btn is-primary">
            Открыть видео-момент ✨
          </button>
        </form>
      )}

      {/* Финал: видео-фрагмент и момент вручения цветов вживую */}
      {revealClip && (
        <div className="glass-block reveal-card">
          <span className="modal-greeting">Тайм-код {quest.targetCode}</span>
          <h2 className="stats-title">Зверополис 2 💜</h2>
          <p className="stats-subtitle">{quest.clipCaption}</p>

          <video
            src={quest.clipSrc}
            ref={videoRef}
            className="reveal-video"
            controls
            autoPlay
            playsInline
          />

          <div className="live-gift-box">
            <h3 className="live-gift-title">{quest.liveGiftTitle}</h3>
            <p className="live-gift-text">{quest.liveGiftText}</p>
          </div>

          <button
            type="button"
            className="modal-btn is-secondary"
            onClick={handleReplayVideo}
          >
            Пересмотреть фрагмент ещё раз 🔁
          </button>

          {onRestart && (
            <button
              type="button"
              className="modal-btn is-secondary"
              onClick={onRestart}
            >
              Пройти сначала
            </button>
          )}
        </div>
      )}
    </section>
  );
};