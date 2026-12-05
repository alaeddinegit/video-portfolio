/* ───── Edit these to personalise the portfolio ───── */
window.SITE = {
  name: "Portfolio",          // shown in the logo, intro, hero and footer
  email: "",                  // e.g. "hello@example.com" → shows the "Start your project" button
  whatsapp: "",               // e.g. "213555000000" (used only if email is empty)
  links: [                    // e.g. ["Instagram", "https://instagram.com/…"]
  ],
};

/* cat: cine | event | talk */
const m = (id, cat, client, title, kicker, seconds, extra = {}) => ({
  id, cat, client, title, kicker, seconds,
  dur: `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, "0")}`,
  full: `media/video/${id}.mp4`,
  preview: `media/preview/${id}.mp4`,
  poster: `media/poster/${id}.jpg`,
  ...extra,
});

window.VIDEOS = [
  // 01 · Cinematic
  m("izem", "cine", "Izem Energy", "Izem Energy", "Commercial", 36, { hero: true, feature: true }),
  m("zafira-clinique", "cine", "Zafira Clinique", "Zafira Clinique", "Brand film", 112),
  m("lalla-malak", "cine", "Lalla Malak", "Lalla Malak Collection", "Brand film", 53),
  m("daymouma-store", "cine", "Daymouma Store", "Daymouma Store", "Brand film", 49),
  m("woodtech", "cine", "Woodtech", "Woodtech", "Cinematic teaser", 37),

  // 02 · Events
  m("woodtech-jour-j", "event", "Woodtech", "Woodtech — Opening Day", "Exhibition recap", 36),
  m("woodtech-interview", "event", "Woodtech", "Exhibitor Voices", "Interviews", 69),
  m("sm-mobilier-interview", "event", "SM Mobilier", "SM Mobilier at Woodtech", "Stand interview", 81),
  m("mps-j3", "event", "MPS", "MPS — Countdown J-3", "Event teaser", 54),
  m("mps-j2", "event", "MPS", "MPS — Countdown J-2", "Event teaser", 61),
  m("mps-interview", "event", "MPS", "MPS — The Interview", "Interview", 84),
  m("laitus-event", "event", "Laitus", "Laitus Event", "Event recap", 32),
  m("zafira-event", "event", "Zafira Clinique", "Zafira Event", "Event recap", 47),

  // 03 · Talking head
  m("dr-naima", "talk", "Dr Naima", "Dr Naima", "Expert talk", 31),
  m("sherif-ali", "talk", "Mr Sherif Ali", "Mr Sherif Ali", "Talking head", 65),
];
