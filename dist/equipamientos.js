"use strict";

const pageText = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const searchText = (value) => String(value ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
const filtersHost = document.getElementById("equipment-filters");
const gridHost = document.getElementById("equipment-grid");
const searchField = document.getElementById("equipment-search");
const countLine = document.getElementById("equipment-count");
const emptyMessage = document.getElementById("equipment-empty");
const detailDialog = document.getElementById("equipment-dialog");
const detailContent = document.getElementById("equipment-detail");
const menuToggle = document.querySelector(".equipment-menu-toggle");
const pageNav = document.getElementById("equipment-navigation");
let activeCategory = new URLSearchParams(location.search).get("categoria") || "all";
if (!families.some(([key]) => key === activeCategory)) activeCategory = "all";

filtersHost.innerHTML = [["all", "Todos"], ...families].map(([key, label]) =>
  '<button class="equipment-filter" type="button" data-equipment-category="' + pageText(key) + '" aria-pressed="false">' +
  '<span>' + pageText(label) + '</span><b aria-hidden="true">↗</b></button>'
).join("");

function equipmentCard(item, index) {
  const image = item.photos?.[0]
    ? '<img src="' + pageText(item.photos[0]) + '" alt="" loading="lazy" width="560" height="370">'
    : '<span class="equipment-no-photo">Imagen disponible<br>por consulta</span>';
  return '<article class="equipment-card" style="--card-order:' + Math.min(index, 12) + '">' +
    '<button class="equipment-card-open" type="button" data-equipment-item="' + pageText(item.id) + '" aria-label="Ver ficha de ' + pageText(item.title) + '">' +
    '<div class="equipment-product-photo' + (item.light ? ' light' : '') + '">' + image +
    '<span class="equipment-card-number">' + String(index + 1).padStart(2, "0") + '</span></div>' +
    '<div class="equipment-product-copy"><p>' + pageText(familyName[item.category] || "Otros procesos") + '</p>' +
    '<h3>' + pageText(item.title) + '</h3><span class="equipment-view">Ver detalles <b aria-hidden="true">↗</b></span></div></button></article>';
}

function renderEquipment() {
  const query = searchText(searchField.value);
  const terms = query.split(/\s+/).filter(Boolean);
  const results = allProducts.filter((item) => {
    if (activeCategory !== "all" && item.category !== activeCategory) return false;
    const searchable = searchText([item.title, item.description, familyName[item.category], ...(item.rows || []).flat()].join(" "));
    return terms.every((term) => searchable.includes(term));
  });
  filtersHost.querySelectorAll("button").forEach((button) =>
    button.setAttribute("aria-pressed", String(button.dataset.equipmentCategory === activeCategory))
  );
  countLine.textContent = results.length + (results.length === 1 ? " equipo" : " equipos") +
    (activeCategory === "all" ? " en " + families.length + " categorías" : " en " + (familyName[activeCategory] || "esta categoría"));
  emptyMessage.hidden = results.length !== 0;
  gridHost.innerHTML = families.map(([category, label]) => {
    const grouped = results.filter((item) => item.category === category);
    if (!grouped.length) return "";
    const cards = grouped.map((item) => equipmentCard(item, results.indexOf(item))).join("");
    return '<section class="equipment-category-group" aria-label="' + pageText(label) + '"><div class="equipment-category-heading"><h3>' + pageText(label) + '</h3><span>' + String(grouped.length).padStart(2, "0") + ' equipos</span></div><div class="equipment-category-grid">' + cards + '</div></section>';
  }).join("");
}

function showEquipment(item) {
  const photo = item.photos?.[0]
    ? '<div class="equipment-detail-photo' + (item.light ? ' light' : '') + '"><img src="' + pageText(item.photos[0]) + '" alt="' + pageText(item.title) + '" width="720" height="500"></div>'
    : '<div class="equipment-detail-photo equipment-no-photo">Ficha visual disponible<br>al solicitar información</div>';
  const specifications = item.rows?.length
    ? '<details class="equipment-specs"><summary>Ver especificaciones disponibles</summary><div class="table-scroll"><table><tbody>' +
      item.rows.map((row) => '<tr>' + row.map((cell, cellIndex) => cellIndex === 0
        ? '<th scope="row">' + pageText(cell) + '</th>' : '<td>' + pageText(cell) + '</td>').join("") + '</tr>').join("") +
      '</tbody></table></div></details>' : '';
  detailContent.innerHTML = '<div class="equipment-detail-layout">' + photo + '<div class="equipment-detail-copy">' +
    '<p class="eyebrow"><span></span> ' + pageText(familyName[item.category] || "Otros procesos") + '</p>' +
    '<h2 id="equipment-dialog-title">' + pageText(item.title) + '</h2><p>' + pageText(item.description || "Consultá por disponibilidad, configuración y aplicación de este equipo.") + '</p>' +
    (item.guide ? '<p class="equipment-guide-note">' + pageText(item.guide) + '</p>' : '') +
    '<a class="action" href="index.html?equipo=' + encodeURIComponent(item.id) + '#contacto">Consultar por email <span aria-hidden="true">↗</span></a>' +
    specifications + '</div></div>';
  detailDialog.showModal();
}

filtersHost.addEventListener("click", (event) => {
  const button = event.target.closest("[data-equipment-category]");
  if (!button) return;
  activeCategory = button.dataset.equipmentCategory;
  const url = new URL(location.href);
  activeCategory === "all" ? url.searchParams.delete("categoria") : url.searchParams.set("categoria", activeCategory);
  history.replaceState({}, "", url);
  renderEquipment();
});
searchField.addEventListener("input", renderEquipment);
gridHost.addEventListener("click", (event) => {
  const button = event.target.closest("[data-equipment-item]");
  if (!button) return;
  const item = allProducts.find((product) => product.id === button.dataset.equipmentItem);
  if (item) showEquipment(item);
});
document.getElementById("equipment-dialog-close").addEventListener("click", () => detailDialog.close());
detailDialog.addEventListener("click", (event) => { if (event.target === detailDialog) detailDialog.close(); });
document.getElementById("equipment-total").textContent = allProducts.length;
renderEquipment();

menuToggle.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(expanded));
  pageNav.classList.toggle("open", expanded);
});
pageNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    pageNav.classList.remove("open");
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && pageNav.classList.contains("open")) {
    menuToggle.setAttribute("aria-expanded", "false");
    pageNav.classList.remove("open");
    menuToggle.focus();
  }
});
