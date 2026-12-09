import { useState, useEffect, useRef } from "react";
import { CONFIG } from "../data/config";

function getTimeDiff(startDateString) {
  const start = new Date(startDateString).getTime();
  const now = Date.now();
  const diff = Math.max(0, now - start);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds };
}

export const StatsScreen = ({ onNext }) => {
  const { statsScreen, startDate } = CONFIG;
  const counters = statsScreen?.counters ?? [];
  const movies = statsScreen?.movies ?? [];
  const memories = statsScreen?.memories ?? [];
  const sweetWords = statsScreen?.sweetWords ?? [];

  const [time, setTime] = useState(() => getTimeDiff(startDate));
  const [activeMedia, setActiveMedia] = useState(null);
  const [memoryIdx, setMemoryIdx] = useState(0);
  const [videoExpanded, setVideoExpanded] = useState(false);
  const lightboxVideoRef = useRef(null);

  // Prefer the device's native fullscreen video player (especially iPhone Safari).
  // If fullscreen is unavailable or denied, expand the in-page player to the viewport.
  const openVideoFullscreen = () => {
    const video = lightboxVideoRef.current;
    if (!video) return;

    if (typeof video.webkitEnterFullscreen === "function") {
      video.webkitEnterFullscreen();
      return;
    }

    if (typeof video.requestFullscreen === "function") {
      const request = video.requestFullscreen();
      if (request && typeof request.catch === "function") {
        request.catch(() => setVideoExpanded(true));
      }
      return;
    }

    setVideoExpanded(true);
  };

  // Рефы для прокрутки фильмов колесом мыши и перетаскиванием
  const moviesCarouselRef = useRef(null);
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  // По умолчанию все три блока спрятаны
  const [openBlocks, setOpenBlocks] = useState({
    movies: false,
    memories: false,
    words: false,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(getTimeDiff(startDate));
    }, 1000);

    return () => clearInterval(timer);
  }, [startDate]);

  useEffect(() => {
    if (memoryIdx >= memories.length) {
      setMemoryIdx(0);
    }
  }, [memories.length, memoryIdx]);

  const toggleBlock = (key) => {
    setOpenBlocks((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

// Прокрутка фильмов колёсиком мыши (без ошибки passive event listener)
  useEffect(() => {
    const el = moviesCarouselRef.current;
    if (!el) return;

    const onWheel = (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Перетаскивание каталога фильмов мышкой (drag-to-scroll)
  const handleMoviesMouseDown = (e) => {
    const el = moviesCarouselRef.current;
    if (!el) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
    el.classList.add("is-dragging");
  };

  const handleMoviesMouseMove = (e) => {
    const el = moviesCarouselRef.current;
    if (!el || !dragStateRef.current.isDown) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = (x - dragStateRef.current.startX) * 1.35;
    if (Math.abs(walk) > 4) {
      dragStateRef.current.moved = true;
    }
    el.scrollLeft = dragStateRef.current.scrollLeft - walk;
  };

  const stopMoviesDrag = () => {
    const el = moviesCarouselRef.current;
    dragStateRef.current.isDown = false;
    if (el) el.classList.remove("is-dragging");
  };

  const currentMemory = memories[memoryIdx] || null;

  const prevMemory = () => {
    if (!memories.length) return;
    setMemoryIdx((prev) => (prev - 1 + memories.length) % memories.length);
  };

  const nextMemory = () => {
    if (!memories.length) return;
    setMemoryIdx((prev) => (prev + 1) % memories.length);
  };

  return (
    <section className="stats-screen">
      {/* Шапка и живой таймер */}
      <header className="glass-block stats-header">
        <span className="modal-greeting">{statsScreen?.greeting}</span>
        <h1 className="stats-title">{statsScreen?.title}</h1>
        <p className="stats-subtitle">{statsScreen?.subtitle}</p>

        <div className="timer-grid">
          <div className="timer-box">
            <span className="timer-num">{time.days}</span>
            <span className="timer-label">дней</span>
          </div>
          <div className="timer-box">
            <span className="timer-num">{String(time.hours).padStart(2, "0")}</span>
            <span className="timer-label">часов</span>
          </div>
          <div className="timer-box">
            <span className="timer-num">{String(time.minutes).padStart(2, "0")}</span>
            <span className="timer-label">минут</span>
          </div>
          <div className="timer-box">
            <span className="timer-num">{String(time.seconds).padStart(2, "0")}</span>
            <span className="timer-label">секунд</span>
          </div>
        </div>
      </header>

      {/* Поцелуи, обнимашки, милые слова */}
      <div className="counters-grid">
        {counters.map((item) => (
          <div key={item.id} className="glass-block counter-card">
            <span className="counter-icon">{item.icon}</span>
            <AnimatedCounterValue value={item.value} />
            <span className="counter-label">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Цитата про любовь */}
      {statsScreen?.quote && (
        <blockquote className="glass-block love-quote">
          <p className="love-quote-text">«{statsScreen.quote.text}»</p>
          <footer className="love-quote-author">— {statsScreen.quote.author}</footer>
        </blockquote>
      )}

      {/* 1. Скрытый блок: Наши любимые фильмы */}
      <div className="glass-block accordion-block">
        <button
          type="button"
          className="accordion-trigger"
          aria-expanded={openBlocks.movies}
          onClick={() => toggleBlock("movies")}
        >
          <span>🎬 Наши любимые фильмы</span>
          <span className="accordion-arrow">{openBlocks.movies ? "−" : "+"}</span>
        </button>

        <div className={`accordion-collapse ${openBlocks.movies ? "is-open" : ""}`}>
          <div className="accordion-inner">
            <p className="carousel-hint">Листай колесиком мыши или тяни в сторону ↔</p>
            <div
              ref={moviesCarouselRef}
              className="movies-carousel"
              onMouseDown={handleMoviesMouseDown}
              onMouseMove={handleMoviesMouseMove}
              onMouseUp={stopMoviesDrag}
              onMouseLeave={stopMoviesDrag}
            >
              {movies.map((movie) => (
                <article key={movie.id} className="movie-card">
                  <div className="movie-poster-wrap">
                    <img
                      src={movie.image}
                      alt={movie.title}
                      draggable={false}
                      className="movie-poster"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                    <span className="movie-fallback">🎞️</span>
                  </div>
                  <h3 className="movie-title">{movie.title}</h3>
                  <p className="movie-note">{movie.note}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Скрытый блок: Наши воспоминания (красивый сториз/полароид-слайдер) */}
      <div className="glass-block accordion-block">
        <button
          type="button"
          className="accordion-trigger"
          aria-expanded={openBlocks.memories}
          onClick={() => toggleBlock("memories")}
        >
          <span>📸 Наши воспоминания</span>
          <span className="accordion-arrow">{openBlocks.memories ? "−" : "+"}</span>
        </button>

        <div className={`accordion-collapse ${openBlocks.memories ? "is-open" : ""}`}>
          <div className="accordion-inner">
            {currentMemory ? (
              <div className="memories-showcase">
                {/* Верхняя шкала-прогресс как в Stories */}
                <div className="memories-bars">
                  {memories.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      aria-label={`Кадр ${idx + 1}`}
                      className={`memory-bar ${idx === memoryIdx ? "is-active" : ""}`}
                      onClick={() => setMemoryIdx(idx)}
                    />
                  ))}
                </div>

                {/* Главная карточка кадра */}
                <div className="memory-stage">
                  <button
                    type="button"
                    className="memory-nav-btn is-prev"
                    aria-label="Предыдущее фото"
                    onClick={prevMemory}
                  >
                    ‹
                  </button>

                  <button
                    type="button"
                    key={currentMemory.id}
                    className="memory-hero-card"
                    onClick={() => setActiveMedia(currentMemory)}
                  >
                    {currentMemory.type === "video" ? (
                      <video
                        src={currentMemory.src}
                        className="memory-hero-media"
                        muted
                        loop
                        autoPlay
                        playsInline
                      />
                    ) : (
                      <img
                        src={currentMemory.src}
                        alt={currentMemory.caption}
                        className="memory-hero-media"
                      />
                    )}

                    <div className="memory-hero-overlay">
                      <div className="memory-hero-top">
                        <span className="memory-counter-pill">
                          {memoryIdx + 1} / {memories.length}
                        </span>
                        <span className="memory-zoom-pill">
                          {currentMemory.type === "video" ? "▶ Видео" : "🔍 Открыть"}
                        </span>
                      </div>

                      <div className="memory-hero-bottom">
                        <p className="memory-hero-caption">{currentMemory.caption}</p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    className="memory-nav-btn is-next"
                    aria-label="Следующее фото"
                    onClick={nextMemory}
                  >
                    ›
                  </button>
                </div>

                {/* Мини-превью снизу для быстрого выбора */}
                {memories.length > 1 && (
                  <div className="memory-thumbs">
                    {memories.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`memory-thumb ${idx === memoryIdx ? "is-active" : ""}`}
                        onClick={() => setMemoryIdx(idx)}
                      >
                        {item.type === "video" ? (
                          <video
                            src={item.src}
                            className="memory-thumb-media"
                            muted
                            playsInline
                            preload="metadata"
                          />
                        ) : (
                          <img
                            src={item.src}
                            alt={item.caption}
                            className="memory-thumb-media"
                          />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="mini-hint">Пока здесь пусто — добавь ваши моменты в config.js 💜</p>
            )}
          </div>
        </div>
      </div>

      {/* 3. Скрытый блок: Наши любимые милые слова */}
      <div className="glass-block accordion-block">
        <button
          type="button"
          className="accordion-trigger"
          aria-expanded={openBlocks.words}
          onClick={() => toggleBlock("words")}
        >
          <span>💬 Наши любимые милые слова</span>
          <span className="accordion-arrow">{openBlocks.words ? "−" : "+"}</span>
        </button>

        <div className={`accordion-collapse ${openBlocks.words ? "is-open" : ""}`}>
          <div className="accordion-inner">
            <div className="words-cloud">
              {sweetWords.map((word, idx) => (
                <span key={idx} className="word-pill">
                  {word}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Кнопка перехода дальше */}
      <button type="button" className="modal-btn is-primary" onClick={onNext}>
        Дальше к вопросикам ✨
      </button>

      {/* Полноэкранный просмотр фото/видео */}
      {activeMedia && (
        <div className={`media-lightbox ${videoExpanded ? "is-video-expanded" : ""}`} onClick={() => { setVideoExpanded(false); setActiveMedia(null); }}>
          <div className={`media-lightbox-card ${videoExpanded ? "is-video-expanded" : ""}`} onClick={(e) => e.stopPropagation()}>
            {activeMedia.type === "video" ? (
              <>
                <video
                  ref={lightboxVideoRef}
                  src={activeMedia.src}
                  className="media-lightbox-content"
                  controls
                  autoPlay
                  playsInline
                  webkit-playsinline="true"
                />
                <button
                  type="button"
                  className="modal-btn is-primary video-fullscreen-btn"
                  onClick={openVideoFullscreen}
                >
                  ⛶ На весь экран
                </button>
              </>
            ) : (
              <img
                src={activeMedia.src}
                alt={activeMedia.caption}
                className="media-lightbox-content"
              />
            )}
            <p className="media-lightbox-caption">{activeMedia.caption}</p>
            <button
              type="button"
              className="modal-btn is-secondary"
              onClick={() => setActiveMedia(null)}
            >
              Закрыть
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

function AnimatedCounterValue({ value }) {
  const match = String(value).match(/^(\d+)(.*)$/);
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (!match) {
      setDisplayValue(value);
      return;
    }

    const target = Number(match[1]);
    const suffix = match[2] || "";
    const duration = 900;
    const startTime = performance.now();
    let frameId;

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      setDisplayValue(`${current}${suffix}`);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return <strong className="counter-value">{displayValue}</strong>;
}