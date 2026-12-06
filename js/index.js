const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const root = document.documentElement;

const sections = $$("section[id]");
const navLinks = $$("header nav a[href^='#'], nav a[href^='#'], .nav-link");

function updateActiveLink() {
  if (!sections.length) return;
  const offset = 140;
  let currentId = sections[0].id;

  sections.forEach((sec) => {
    if (window.scrollY >= sec.offsetTop - offset) {
      currentId = sec.id;
    }
  });

  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 5) {
    currentId = sections[sections.length - 1].id;
  }

  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${currentId}`;
    link.classList.toggle("active", isActive);
  });
}

const themeBtn = $("#theme-toggle") || $("#theme-toggle-button");

function applyTheme(theme) {
  root.classList.toggle("dark", theme === "dark");
}

const savedTheme =
  localStorage.getItem("theme") ||
  (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
applyTheme(savedTheme);

themeBtn?.addEventListener("click", () => {
  const next = root.classList.contains("dark") ? "light" : "dark";
  applyTheme(next);
  localStorage.setItem("theme", next);
});

const tabBtns = $$(".tab-btn, .portfolio-filter");
const items = $$(".portfolio-item");
const activeTabClasses = ["bg-gradient-to-r", "from-primary", "to-secondary", "text-white", "shadow-lg"];
const inactiveTabClasses = ["bg-white", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300"];

tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabBtns.forEach((b) => {
      b.classList.remove("active", ...activeTabClasses);
      b.classList.add(...inactiveTabClasses);
      b.setAttribute("aria-selected", "false");
    });

    btn.classList.remove(...inactiveTabClasses);
    btn.classList.add("active", ...activeTabClasses);
    btn.setAttribute("aria-selected", "true");

    const filter = btn.dataset.filter;
    items.forEach((item) => {
      const show = filter === "all" || item.dataset.category === filter;
      item.classList.toggle("hidden", !show);
      item.classList.toggle("hide", !show);
    });
  });
});

const track = $(".carousel-track") || $("#testimonials-carousel");
const slides = $$(".carousel-slide, .testimonial-card");
const dotsWrap = $(".carousel-dots");
let index = 0;
let autoPlay;

function getVisibleSlides() {
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 768) return 2;
  return 1;
}

if (dotsWrap && slides.length) {
  dotsWrap.innerHTML = "";
  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.addEventListener("click", () => {
      const maxIndex = Math.max(0, slides.length - getVisibleSlides());
      goTo(Math.min(i, maxIndex));
      startAuto();
    });
    dotsWrap.appendChild(dot);
  });
}

const dots = dotsWrap ? $$("button", dotsWrap) : $$(".carousel-indicator");

if (!dotsWrap && dots.length) {
  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      const maxIndex = Math.max(0, slides.length - getVisibleSlides());
      goTo(Math.min(i, maxIndex));
      startAuto();
    });
  });
}

function goTo(i) {
  if (!track || !slides.length) return;
  const visible = getVisibleSlides();
  const maxIndex = Math.max(0, slides.length - visible);

  if (i > maxIndex) index = 0;
  else if (i < 0) index = maxIndex;
  else index = i;

  const dir = root.dir === "rtl" || document.body.dir === "rtl" ? 1 : -1;
  const step = 100 / visible;
  track.style.transform = `translateX(${dir * index * step}%)`;
  dots.forEach((d, n) => d.classList.toggle("active", n === index));
}

function startAuto() {
  stopAuto();
  autoPlay = setInterval(() => goTo(index + 1), 4000);
}

function stopAuto() {
  clearInterval(autoPlay);
}

($("#carousel-next") || $("#next-testimonial"))?.addEventListener("click", () => {
  goTo(index + 1);
  startAuto();
});

($("#carousel-prev") || $("#prev-testimonial"))?.addEventListener("click", () => {
  goTo(index - 1);
  startAuto();
});

$(".carousel")?.addEventListener("mouseenter", stopAuto);
$(".carousel")?.addEventListener("mouseleave", startAuto);
window.addEventListener("resize", () => goTo(index));

if (slides.length) {
  goTo(0);
  startAuto();
}

const sidebar = $("#settings-sidebar") || $("#theme-sidebar") || $("[data-settings-sidebar]");
const settingsToggleBtn = $("#settings-toggle") || $("#settings-btn") || $("[data-settings-toggle]");
const settingsCloseBtn = $("#settings-close") || $("#close-settings") || $("[data-settings-close]");
const fontBtns = $$(".font-option, .font-btn");

const defaultSettings = {
  font: "Tajawal",
  primary: "#6366f1",
  secondary: "#8b5cf6"
};

const themePalettes = [
  { primary: "#6366f1", secondary: "#8b5cf6" },
  { primary: "#f43f5e", secondary: "#fb923c" },
  { primary: "#10b981", secondary: "#059669" },
  { primary: "#0ea5e9", secondary: "#38bdf8" },
  { primary: "#ef4444", secondary: "#f43f5e" },
  { primary: "#f59e0b", secondary: "#ea580c" }
];

const colorGrid =
  $("#theme-colors-grid") ||
  $("#theme-colors") ||
  (sidebar &&
    [...sidebar.querySelectorAll("h3, h4, p, span")]
      .find((el) => el.textContent.trim().includes("لون الثيم"))
      ?.nextElementSibling);

if (colorGrid && colorGrid.children.length === 0) {
  themePalettes.forEach((palette) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "theme-color-btn w-12 h-12 rounded-full cursor-pointer transition-all duration-200 hover:scale-110 shadow-md";
    btn.dataset.primary = palette.primary;
    btn.dataset.secondary = palette.secondary;
    btn.style.background = `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`;
    colorGrid.appendChild(btn);
  });
}

const colorBtns = $$(".color-btn, .theme-color-btn");

function openSidebar() {
  if (!sidebar) return;
  sidebar.classList.remove("translate-x-full", "-translate-x-full", "hidden", "invisible", "opacity-0");
  sidebar.classList.add("open", "translate-x-0", "visible", "opacity-100");
  sidebar.style.transform = "translateX(0)";
  if (settingsToggleBtn && !sidebar.contains(settingsToggleBtn)) {
    settingsToggleBtn.style.transition = "transform 0.3s ease";
    settingsToggleBtn.style.transform = `translateX(-${sidebar.offsetWidth}px)`;
  }
}

function closeSidebar() {
  if (!sidebar) return;
  sidebar.classList.remove("open", "translate-x-0", "visible", "opacity-100");
  sidebar.classList.add("translate-x-full");
  sidebar.style.transform = "";
  if (settingsToggleBtn && !sidebar.contains(settingsToggleBtn)) {
    settingsToggleBtn.style.transform = "";
  }
}

settingsToggleBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  const isOpen = sidebar?.classList.contains("open") || sidebar?.classList.contains("translate-x-0");
  if (isOpen) {
    closeSidebar();
  } else {
    openSidebar();
  }
});

settingsCloseBtn?.addEventListener("click", closeSidebar);

document.addEventListener("click", (e) => {
  if (sidebar && !sidebar.contains(e.target) && !e.target.closest("#settings-toggle, #settings-btn, [data-settings-toggle]")) {
    closeSidebar();
  }
});

function setColor(color, secondary) {
  root.style.setProperty("--primary", color);
  root.style.setProperty("--color-primary", color);
  if (secondary) {
    root.style.setProperty("--secondary", secondary);
    root.style.setProperty("--color-secondary", secondary);
  }

  colorBtns.forEach((btn) => {
    const btnColor = btn.dataset.color || btn.dataset.primary;
    const isSelected = btnColor === color;
    btn.classList.toggle("active", isSelected);
    btn.style.outline = isSelected ? `3px solid ${color}` : "";
    btn.style.outlineOffset = isSelected ? "3px" : "";
    btn.style.transform = isSelected ? "scale(1.08)" : "";
  });

  localStorage.setItem("primaryColor", color);
  if (secondary) localStorage.setItem("secondaryColor", secondary);
  updateActiveLink();
}

function setFont(font) {
  root.style.setProperty("--font", font);
  document.body.classList.remove("font-alexandria", "font-tajawal", "font-cairo");
  document.body.classList.add(`font-${font.toLowerCase()}`);
  document.body.style.fontFamily = `'${font}', sans-serif`;

  const primaryColor = getComputedStyle(root).getPropertyValue("--color-primary").trim() || "#6366f1";

  fontBtns.forEach((btn) => {
    const isSelected = btn.dataset.font === font;
    btn.classList.toggle("active", isSelected);
    btn.style.borderColor = isSelected ? primaryColor : "";
    btn.style.backgroundColor = isSelected ? "rgba(99, 102, 241, 0.1)" : "";

    const checkBadge = btn.querySelector(".font-check, .check-icon, svg");
    if (checkBadge && !checkBadge.closest("h4, span")) {
      checkBadge.style.opacity = isSelected ? "1" : "0";
    }
  });

  localStorage.setItem("font", font);
}

colorBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    setColor(btn.dataset.color || btn.dataset.primary, btn.dataset.secondary);
    const currentFont = localStorage.getItem("font") || defaultSettings.font;
    setFont(currentFont);
  });
});

fontBtns.forEach((btn) => {
  btn.addEventListener("click", () => setFont(btn.dataset.font));
});

$("#font-select")?.addEventListener("change", (e) => setFont(e.target.value));

$("#reset-settings")?.addEventListener("click", () => {
  localStorage.removeItem("primaryColor");
  localStorage.removeItem("secondaryColor");
  localStorage.removeItem("font");
  setColor(defaultSettings.primary, defaultSettings.secondary);
  setFont(defaultSettings.font);
  const select = $("#font-select");
  if (select) select.selectedIndex = 0;
});

const savedColor = localStorage.getItem("primaryColor") || defaultSettings.primary;
const savedSecondary = localStorage.getItem("secondaryColor") || defaultSettings.secondary;
const savedFont = localStorage.getItem("font") || defaultSettings.font;

setColor(savedColor, savedSecondary);
setFont(savedFont);
const select = $("#font-select");
if (select) select.value = savedFont;

const topBtn = $("#scroll-top") || $("#scroll-to-top");

function toggleTopBtn() {
  const isVisible = window.scrollY > 300;
  topBtn?.classList.toggle("show", isVisible);
  topBtn?.classList.toggle("opacity-100", isVisible);
  topBtn?.classList.toggle("visible", isVisible);
  topBtn?.classList.toggle("opacity-0", !isVisible);
  topBtn?.classList.toggle("invisible", !isVisible);
}

topBtn?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

window.addEventListener(
  "scroll",
  () => {
    updateActiveLink();
    toggleTopBtn();
  },
  { passive: true }
);

updateActiveLink();
toggleTopBtn();