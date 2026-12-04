(function () {
"use strict";

const codes = `
AD AE AF AG AI AL AM AO AQ AR AS AT AU AW
AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN
BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH
CI CK CL CM CN CO CR CU CV CW CX CY CZ DE
DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ
FK FM FO FR GA GB GD GE GF GG GH GI GL GM
GN GP GQ GR GT GU GW GY HK HN HR HT HU ID
IE IL IM IN IO IQ IR IS IT JE JM JO JP KE
KG KH KI KM KN KP KR KW KY KZ LA LB LC LI
LK LR LS LT LU LV LY MA MC MD ME MF MG MH
MK ML MM MN MO MP MQ MR MS MT MU MV MW MX
MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ
OM PA PE PF PG PH PK PL PM PN PR PS PT PW
PY QA RE RO RS RU RW SA SB SC SD SE SG SH
SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ
TC TD TG TH TJ TK TL TM TN TO TR TT TV TW
TZ UA UG US UY UZ VA VC VE VG VI VN VU WF
WS XK YE YT ZA ZM ZW AC TA
`.trim().split(/\s+/);

const names = new Intl.DisplayNames(
["fr"], {type:"region"}
);

const countries = codes.map(code => ({
code: code,
name: names.of(code),
flag: String.fromCodePoint(
...code.split("").map(c => 127397 + c.charCodeAt(0))
)
})).sort((a,b) =>
a.name.localeCompare(b.name,"fr")
);

const search = document.getElementById("destinationSearch");
const select = document.getElementById("destinationCountry");
const count = document.getElementById("destinationCount");

function normalize(value) {
return value.normalize("NFD")
.replace(/[\u0300-\u036f]/g,"")
.toLowerCase().trim();
}

function renderCountries() {
const previous = select.value;
const query = normalize(search.value);

const filtered = countries.filter(country =>
normalize(country.name).includes(query) ||
country.code.toLowerCase() === query
);

select.replaceChildren(
new Option("Choisir un pays","")
);

filtered.forEach(country => {
select.add(new Option(
country.flag + " " + country.name,
country.name
));
});

if (filtered.some(country => country.name === previous)) {
select.value = previous;
}

count.textContent = filtered.length
+ " pays et territoires dans la liste.";

}

search.addEventListener("input",renderCountries);
renderCountries();

})();

"use strict";
// Use the same cart storage as panier.html. Never erase or migrate legacy data here.
const CART_STORAGE_KEY = "achatpro_cart";
const byId = id => document.getElementById(id);
const productCards = Array.from(document.querySelectorAll(".product-card"));

function showMessage(id, text) {
  const element = byId(id);
  element.textContent = text;
  element.hidden = !text;
}

function readCartCount() {
  const raw = localStorage.getItem(CART_STORAGE_KEY);
  if (raw === null) return 0;
  const items = JSON.parse(raw);
  if (!Array.isArray(items)) throw new Error("Invalid cart data");
  let total = 0;
  for (const item of items) {
    if (!item || typeof item !== "object") throw new Error("Invalid cart item");
    const name = item.name || item.title;
    const quantity = Number(item.quantity ?? item.qty ?? 1);
    if (typeof name !== "string" || !name.trim() || !Number.isSafeInteger(quantity) || quantity < 1) {
      throw new Error("Invalid cart item");
    }
    total += quantity;
    if (!Number.isSafeInteger(total)) throw new Error("Invalid cart total");
  }
  return total;
}

function updateCart() {
  const count = byId("cartCount");
  const summary = byId("cartItems");
  try {
    const total = readCartCount();
    count.textContent = String(total);
    summary.textContent = total === 0 ? "Votre panier est vide." : total + (total === 1 ? " article dans votre panier." : " articles dans votre panier.");
    byId("cartLink").setAttribute("aria-label", "Panier : " + total + " article(s)");
  } catch (error) {
    count.textContent = "?";
    summary.textContent = "Le contenu du panier ne peut pas être vérifié actuellement.";
    byId("cartLink").setAttribute("aria-label", "Panier : contenu non vérifié");
  }
}

// The main page only displays the count. All cart editing stays in panier.html.
window.addEventListener("pageshow", updateCart);
window.addEventListener("storage", event => {
  if (event.key === CART_STORAGE_KEY || event.key === null) updateCart();
});

function normalizeText(value) {
  return String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function applyFilter(predicate) {
  let visible = 0;
  productCards.forEach(card => {
    const matches = predicate(card);
    card.classList.toggle("hidden", !matches);
    if (matches) visible += 1;
  });
  showMessage("searchMessage", visible === 0 ? "Aucun résultat dans cette catégorie. Vous pouvez préparer une demande d'achat." : "");
}

function resetCatalog() {
  byId("searchInput").value = "";
  applyFilter(() => true);
}

function filterCategory(category) {
  byId("searchInput").value = "";
  applyFilter(card => card.dataset.category === category);
}

function searchProducts() {
  const query = normalizeText(byId("searchInput").value);
  applyFilter(card => !query || normalizeText(card.dataset.category + " " + card.querySelector("h3").textContent + " " + card.querySelector("p").textContent).includes(query));
  byId("produits").scrollIntoView();
}

byId("searchForm").addEventListener("submit", event => {
  event.preventDefault();
  searchProducts();
});
byId("searchInput").addEventListener("input", event => {
  if (!event.target.value.trim()) resetCatalog();
});
document.querySelectorAll("[data-reset-catalog]").forEach(link => link.addEventListener("click", resetCatalog));
document.querySelectorAll("[data-filter]").forEach(link => link.addEventListener("click", () => filterCategory(link.dataset.filter)));

// Catalog cards are quote categories, not purchasable products.
function requestProduct(product, category) {
  byId("requestedProduct").value = product;
  byId("requestCategory").value = category;
  invalidateDraft();
  byId("demande").scrollIntoView();
}
document.querySelectorAll("[data-request]").forEach(button => {
  button.addEventListener("click", () => requestProduct(button.dataset.request, button.closest(".product-card").dataset.category));
});

byId("couponForm").addEventListener("submit", event => {
  event.preventDefault();
  const code = byId("couponInput").value.trim();
  showMessage("couponMessage", code ? "Le système promotionnel n'est pas encore actif. Aucun code n'a été validé." : "Veuillez entrer un code promotionnel.");
});

async function copyText(text) {
  if (!navigator.clipboard || !window.isSecureContext) return false;
  try { await navigator.clipboard.writeText(text); return true; }
  catch (error) { return false; }
}

byId("copyReferralButton").addEventListener("click", async () => {
  const code = byId("referralCode").textContent.trim();
  const copied = await copyText(code);
  showMessage("referralMessage", copied ? "Code copié : " + code : "Copiez manuellement votre code : " + code);
});

function invalidateDraft() {
  byId("purchaseDraft").value = "";
  byId("draftGroup").hidden = true;
  showMessage("formMessage", "");
  showMessage("draftMessage", "");
}

const purchaseForm = byId("purchaseForm");
purchaseForm.addEventListener("input", invalidateDraft);
purchaseForm.addEventListener("change", invalidateDraft);
purchaseForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(purchaseForm);
  const field = name => String(data.get(name) || "").trim();
  if (!field("name") || !field("country") || !field("product")) {
    invalidateDraft();
    showMessage("formMessage", "Veuillez renseigner votre nom, votre pays et le produit recherché.");
    return;
  }
  const lines = [
    "DEMANDE D'ACHAT - ACHATPRO",
    "Nom : " + field("name"),
    "E-mail : " + (field("email") || "Non renseigné"),
    "Destination : " + field("country"),
    "Catégorie : " + field("category"),
    "Produit ou lien : " + field("product"),
    "Précisions : " + (field("details") || "Aucune"),
    "Prix et transport : à confirmer."
  ];
  byId("purchaseDraft").value = lines.join("\n");
  byId("draftGroup").hidden = false;
  showMessage("draftMessage", "");
  showMessage("formMessage", "Votre demande est prête à copier. Aucune commande réelle n'a été envoyée.");
});
byId("copyDraftButton").addEventListener("click", async () => {
  const draft = byId("purchaseDraft");
  const text = draft.value;
  if (!text) return;
  const copied = await copyText(text);
  if (draft.value !== text) return;
  if (!copied) { draft.focus(); draft.select(); }
  showMessage("draftMessage", copied ? "Demande copiée." : "Sélectionnez et copiez manuellement le texte de votre demande.");
});

byId("prepareRequestButton").disabled = false;
updateCart();
