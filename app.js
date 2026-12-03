"use strict";

const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const byId = (id) => document.getElementById(id);
const toText = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const normalize = (value) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
const formatIndex = (index) => String(index + 1).padStart(2, "0");

const topMenu = document.querySelector(".menu-toggle");
const nav = byId("nav");
function closeMenu() {
  nav.classList.remove("open");
  topMenu.setAttribute("aria-expanded", "false");
}
topMenu.addEventListener("click", () => {
  if (nav.classList.contains("open")) closeMenu();
  else {
    nav.classList.add("open");
    topMenu.setAttribute("aria-expanded", "true");
  }
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".top")) closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    closeMenu();
    topMenu.focus();
  }
});

const hero = byId("inicio");
const heroTitle = byId("hero-title");
const machine = byId("hero-machine");
const slideSelect = byId("slide-select");
const mascot = byId("hero-mascot");
const mascotIdle = "assets/puma-casco.png";
const mascotWalk = "assets/mascota-animada/puma-caminando.webp";
let activeSlide = 0;
let paused = motion.matches;
let carouselTimer;
let pumaStepTimer;
function walkPuma(duration = 2400) {
  if (motion.matches) return;
  clearTimeout(pumaStepTimer);
  hero.dataset.pumaDirection = activeSlide % 2 === 0 ? "left" : "right";
  hero.classList.add("mascot-walking");
  mascot.src = mascotWalk;
  pumaStepTimer = setTimeout(() => {
    mascot.src = mascotIdle;
    hero.classList.remove("mascot-walking");
  }, duration);
}
slideSelect.innerHTML = slides.map((slide, index) =>
  '<button type="button" data-slide="' + index + '" aria-label="Mostrar ' + toText(slide.heading.join(" ")) + '" title="' + toText(slide.heading.join(" ")) + '"><span>' + formatIndex(index) + '</span><b>' + toText(slide.heading.join(" ")) + '</b></button>'
).join("");

function animateSwap(element) {
  if (motion.matches) return;
  element.classList.remove("change");
  void element.offsetWidth;
  element.classList.add("change");
}

function renderSlide(index, animate = true) {
  activeSlide = (index + slides.length) % slides.length;
  const slide = slides[activeSlide];
  const item = productById.get(slide.product);
  heroTitle.innerHTML = toText(slide.heading[0]) + " <em>" + toText(slide.heading[1]) + "</em>";
  byId("hero-description").textContent = slide.text;
  byId("hero-puma").textContent = slide.puma;
  byId("station-title").textContent = slide.heading.join(" ").toUpperCase();
  byId("hero-link").dataset.filter = slide.category;
  byId("hero-link").setAttribute("aria-label", "Ver equipos de " + slide.heading.join(" "));
  machine.src = item.photos[0];
  machine.alt = item.title;
  slideSelect.querySelectorAll("button").forEach((button, itemIndex) => button.setAttribute("aria-pressed", String(itemIndex === activeSlide)));
  byId("showroom-counter").textContent = formatIndex(activeSlide) + " / " + formatIndex(slides.length - 1);
  if (animate) {
    [byId("hero-copy"), byId("hero-puma"), machine].forEach(animateSwap);
    walkPuma();
  }
}

function scheduleCarousel() {
  clearInterval(carouselTimer);
  if (!paused && !document.hidden) {
    carouselTimer = setInterval(() => {
      if (hero.matches(":hover") || hero.contains(document.activeElement) || byId("product-dialog").open) return;
      renderSlide((activeSlide + 1) % slides.length);
    }, 9000);
  }
}
slideSelect.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-slide]");
  if (button) {
    renderSlide(Number(button.dataset.slide));
    scheduleCarousel();
  }
});
byId("slide-prev").addEventListener("click", () => { renderSlide(activeSlide - 1); scheduleCarousel(); });
byId("slide-next").addEventListener("click", () => { renderSlide(activeSlide + 1); scheduleCarousel(); });
motion.addEventListener("change", () => {
  paused = motion.matches;
  if (motion.matches) {
    clearTimeout(pumaStepTimer);
    mascot.src = mascotIdle;
    hero.classList.remove("mascot-walking");
  }
  scheduleCarousel();
});
document.addEventListener("visibilitychange", scheduleCarousel);
renderSlide(0, false);
scheduleCarousel();

// El Puma inicia el recorrido mientras la estación de fábrica entra en escena.
walkPuma(2500);

const filters = byId("filters");
const productGrid = byId("product-grid");
const search = byId("search");
const showAll = document.createElement("button");
showAll.className = "action show-all";
showAll.type = "button";
showAll.textContent = "Ver todos los equipos";
productGrid.after(showAll);
let activeFamily = "all";
let showFullCatalog = false;

filters.innerHTML = [["all", "Todos"], ...families].map(([key, label]) =>
  '<button type="button" data-filter="' + key + '">' + toText(label) + '</button>'
).join("");

function renderCard(item) {
  const photo = item.photos[0] ? '<img src="' + toText(item.photos[0]) + '" alt="" loading="lazy" width="480" height="270">' : '<span class="no-photo">Configuración a consultar</span>';
  return '<article class="product-card"><div class="product-photo' + (item.light ? ' light' : '') + '">' + photo +
    '</div><div class="product-info"><p>' + toText(familyName[item.category]) + '</p><h3>' + toText(item.title) +
    '</h3><button type="button" data-product="' + item.id + '" aria-label="' + toText("Ver ficha de " + item.title) +
    '">Ver ficha <span aria-hidden="true">↗</span></button></div></article>';
}

function renderCatalog() {
  const query = normalize(search.value);
  const results = allProducts.filter((item) => {
    const matchesFamily = activeFamily === "all" || item.category === activeFamily;
    const searchable = normalize([item.title, item.description, familyName[item.category], ...(item.rows || []).flat()].join(" "));
    return matchesFamily && query.split(/\s+/).every((word) => searchable.includes(word));
  });
  const limited = !showFullCatalog && activeFamily === "all" && !query && results.length > 9;
  const shown = limited ? results.slice(0, 9) : results;
  filters.querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.filter === activeFamily)));
  byId("catalog-count").textContent = limited ? "Mostrando " + shown.length + " de " + results.length + " equipos" :
    results.length + (results.length === 1 ? " equipo" : " equipos");
  productGrid.innerHTML = shown.length ? shown.map(renderCard).join("") : '<p class="empty">No encontramos equipos para esa búsqueda.</p>';
  showAll.hidden = !limited;
}
showAll.addEventListener("click", () => {
  showFullCatalog = true;
  renderCatalog();
  productGrid.querySelectorAll("button")[9]?.focus({ preventScroll: true });
});
search.addEventListener("input", renderCatalog);
function setCategory(category) {
  activeFamily = category;
  search.value = "";
  renderCatalog();
}
document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-filter]");
  if (target) setCategory(target.dataset.filter);
  if (event.target.closest("#nav a")) closeMenu();
});
renderCatalog();

const homeHighlights = [
  [recommended[0], "CORTE LÁSER", "corte"],
  [recommended[1], "PLEGADO CNC", "plegado"],
  [recommended[3], "SOLDADURA", "soldadura"]
];
byId("home-highlights").innerHTML = homeHighlights.map(([id, label, category], index) => {
  const item = productById.get(id);
  return '<a class="highlight-card" href="equipamientos.html?categoria=' + category + '" target="_blank" rel="noopener">' +
    '<span class="highlight-index">0' + (index + 1) + '</span>' +
    (item.photos[0] ? '<img src="' + toText(item.photos[0]) + '" alt="" loading="lazy" width="620" height="360">' : '') +
    '<div><p>' + label + '</p><h3>' + toText(item.title) + '</h3><span>Ver línea <b aria-hidden="true">↗</b></span></div></a>';
}).join("");
byId("home-highlights").addEventListener("click", (event) => {
  const button = event.target.closest("[data-product]");
  if (button) openProduct(productById.get(button.dataset.product), button);
});

byId("process-grid").innerHTML = processes.map(([title, text, category, id, index]) => 
  '<a class="process-card" data-filter="' + category + '" href="#categorias" style="--photo:url(\'' +
  productById.get(id).photos[index] + '\')"><div><h3>' + toText(title) + '</h3><p>' + toText(text) + '</p></div></a>'
).join("");
byId("engineering-photo").src = "assets/posters/01.jpg";

const inquiryProduct = byId("inquiry-product");
const inquiry = byId("inquiry");
for (const [key, title] of families) {
  const group = document.createElement("optgroup");
  group.label = title;
  allProducts.filter((item) => item.category === key).forEach((item) => group.append(new Option(item.title, item.id)));
  inquiryProduct.append(group);
}
const requestedEquipment = new URLSearchParams(location.search).get("equipo");
if (requestedEquipment && Array.from(inquiryProduct.options).some((option) => option.value === requestedEquipment)) {
  inquiryProduct.value = requestedEquipment;
}

const detail = byId("detail");
const dialog = byId("product-dialog");
const closeDetail = dialog.querySelector(".dialog-close");
let openedProduct;
let lastProductButton;
let movingToForm = false;

function specifications(rows) {
  if (!rows?.length) return "";
  return '<details class="detail-specs"><summary>Datos técnicos</summary><div class="table-scroll"><table><tbody>' +
    rows.map((row) => '<tr>' + row.map((value, index) =>
      index === 0 ? '<th scope="row">' + toText(value) + '</th>' : '<td>' + toText(value) + '</td>'
    ).join("") + '</tr>').join("") + '</tbody></table></div></details>';
}

function openProduct(item, button) {
  openedProduct = item;
  lastProductButton = button;
  movingToForm = false;
  const hasPhotos = item.photos.length > 0;
  const gallery = hasPhotos ? '<div><div class="detail-photo' + (item.light ? ' light' : '') +
    '"><img id="detail-photo" src="' + item.photos[0] + '" alt="' + toText(item.title) + ' · foto 1"></div>' +
    (item.photos.length > 1 ? '<div class="detail-thumbs" aria-label="Fotos del equipo">' + item.photos.map((src, index) =>
      '<button type="button" data-photo="' + index + '" aria-label="Ver foto ' + (index + 1) + '" aria-pressed="' +
      (index === 0) + '"><img src="' + src + '" alt="" loading="lazy" width="56" height="39"></button>'
    ).join("") + '</div>' : '') + '</div>' : '<div class="detail-photo"><span class="no-photo">Configuración a consultar</span></div>';
  detail.innerHTML = '<div class="detail-heading"><p class="eyebrow"><span></span>' + toText(familyName[item.category]) +
    '</p><h2 id="detail-title">' + toText(item.title) + '</h2></div><div class="detail-layout">' + gallery +
    '<div class="detail-copy"><p>' + toText(item.description) +
    '</p><div class="guide-detail"><img class="puma-motion" src="assets/puma-casco.png" alt="Puma" width="72" height="95"><p>' +
    toText(item.guide) + '</p></div><button class="action" type="button" id="consult-product">Consultar por este equipo <span aria-hidden="true">↗</span></button></div></div>' +
    specifications(item.rows);
  dialog.showModal();
  dialog.scrollTop = 0;
  closeDetail.focus({ preventScroll: true });
}

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-product]");
  if (button) openProduct(productById.get(button.dataset.product), button);
});
closeDetail.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener("close", () => {
  if (!movingToForm) lastProductButton?.focus({ preventScroll: true });
});
detail.addEventListener("click", (event) => {
  const button = event.target.closest("[data-photo]");
  if (button) {
    const index = Number(button.dataset.photo);
    const image = byId("detail-photo");
    image.src = openedProduct.photos[index];
    image.alt = openedProduct.title + " · foto " + (index + 1);
    detail.querySelectorAll("[data-photo]").forEach((thumb) => thumb.setAttribute("aria-pressed", String(thumb === button)));
  }
  if (event.target.closest("#consult-product")) {
    movingToForm = true;
    inquiryProduct.value = openedProduct.id;
    dialog.close();
    byId("contacto").scrollIntoView();
    inquiry.elements.namedItem("name").focus({ preventScroll: true });
  }
});

const video = byId("demo");
const videoList = byId("video-list");
const videoError = byId("video-error");
videoList.innerHTML = videos.map((title, index) => {
  const thumb = index === 8 ? '<span class="video-placeholder" aria-hidden="true">▶</span>' :
    '<img src="assets/posters/' + formatIndex(index) + '.jpg" alt="" loading="lazy" width="72" height="42">';
  return '<button type="button" data-video="' + index + '">' + thumb + '<span>' + toText(title) +
    '</span><span class="play-icon" aria-hidden="true">▶</span></button>';
}).join("");

function setVideo(index, play) {
  const id = formatIndex(index);
  const file = "assets/videos/" + id + ".mp4";
  videoError.hidden = true;
  video.pause();
  video.poster = index === 8 ? "" : "assets/posters/" + id + ".jpg";
  video.src = file;
  byId("video-file").href = file;
  byId("video-file").download = "Puma-Hi-Tech-" + id + ".mp4";
  video.setAttribute("aria-label", videos[index]);
  videoList.querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", String(Number(button.dataset.video) === index)));
  if (play) video.play().catch(() => { if (video.error) videoError.hidden = false; });
}
video.addEventListener("error", () => { videoError.hidden = false; });
videoList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-video]");
  if (button) setVideo(Number(button.dataset.video), true);
});
setVideo(0, false);

const endpoint = window.pumaConfig.inquiryEndpoint;
const statusLine = byId("form-status");
const status = (message) => {
  statusLine.textContent = message;
  statusLine.hidden = false;
};
byId("form-note").hidden = Boolean(endpoint);
inquiry.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!endpoint) {
    status("Tu consulta todavía no se envió. El correo comercial está pendiente de conexión.");
    return;
  }
  const button = inquiry.querySelector('button[type="submit"]');
  const data = Object.fromEntries(new FormData(inquiry));
  if (!data.name.trim() || !data.message.trim()) {
    status("Completá el nombre y el mensaje antes de enviar.");
    return;
  }
  data.product = productById.get(data.product)?.title ?? "";
  button.disabled = true;
  status("Enviando consulta…");
  try {
    const response = await fetch(endpoint, {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Delivery unavailable");
    inquiry.reset();
    status("Recibimos tu consulta. Te responderemos al email que ingresaste.");
  } catch {
    status("No pudimos enviar la consulta. Podés volver a intentar sin perder tus datos.");
  } finally {
    button.disabled = false;
  }
});

if ("IntersectionObserver" in window) {
  const entrances = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });
  document.querySelectorAll(".section-top, .engineering-copy, .engineering-visual, .process-card, .contact-copy").forEach((item) => {
    item.classList.add("reveal");
    entrances.observe(item);
  });
}
