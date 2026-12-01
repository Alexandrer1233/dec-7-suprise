export const CONFIG = {
  girlfriendName: "Сашуля",
  startDate: "2025-12-07T00:00:00",

  questScreen: {
    movieTitle: "Секретик",
    // Поддерживаем ввод как "1:23:46", так и "01:23:46"
    targetCode: "1:23:46",
    acceptedCodes: ["1:23:46", "01:23:46"],
    parts: ["1", "23", "46"],
    clipSrc: "/media/zver.mp4",
    clipCaption: "«Я люблю тебя очень очень сильно» 💜",
    liveGiftTitle: "Признание 🌸",
    liveGiftText:
      "Слушай, и что с того, что мы с тобой разные? Меня это совершенно не пугает. А вот потерять я тебя боюсь.Очень 💖",
  },

  statsScreen: {
    greeting: "Год вместе ✨",
    title: "Немного цифр о нас",
    subtitle: "Каждый день с тобой превращается в любимое воспоминание.",

    counters: [
      { id: "kisses", icon: "💋", value: "∞", label: "Поцелуев" },
      { id: "hugs", icon: "🫂", value: "100500+", label: "Обнимашек" },
      { id: "words", icon: "💌", value: "24/7", label: "Милых слов" },
    ],

    quote: {
      text: "Рядом с тобой даже самый обычный вечер становится моим любимым моментом в жизни. Люблю тебя больше, чем можно уместить в любые цифры.",
      author: "Твой Олег 💜",
    },

    movies: [
      {
        id: 1,
        title: "Наш самый любимый!",
        note: "Професор умный сук",
        image: "/media/houses.jpg",
      },
      {
        id: 2,
        title: "Смотрели не отрываясь!",
        note: "Обнимунялись и смотрели",
        image: "/media/zaloh.jpg",
      },
      {
        id: 3,
        title: "Зомби!",
        note: "Тут поплакуняли",
        image: "/media/legenda.jpg",
      },
        {
        id: 4,
        title: "Просто веном",
        note: "С кайфом посмотрели зайчик",
        image: "/media/venom.jpg",
      },
    ],

    memories: [
      {
        id: 1,
        type: "image",
        src: "/media/1.jpg",
        caption: "На мальдивах!",
      },
      {
        id: 2,
        type: "video",
        src: "/media/2.MOV",
        caption: "На моей яхте",
      },
      {
        id: 3,
        type: "image",
        src: "/media/3.jpg",
        caption: "Просто мы 💜",
      },
        {
        id: 4,
        type: "image",
        src: "/media/4.jpg",
        caption: "И еще мыы 💜",
      },
    ],

    sweetWords: [
      "Зайчик ☀️",
      "Ципсинка 💜",
      "Любимая ✨",
      "Сладуня 🌸",
      "Котик 🐾",
      "Писик 💖",
    ],
  },
};