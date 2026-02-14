// Comme chez toi — interactions (menu + formulaire mailto)
const burger = document.getElementById("burger");
const nav = document.getElementById("nav");

burger?.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  burger.setAttribute("aria-expanded", String(open));
});

nav?.addEventListener("click", (e) => {
  const t = e.target;
  if (t && t.tagName === "A") {
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  }
});

// Prefill pack from CTA buttons
document.querySelectorAll("[data-pack]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const pack = btn.getAttribute("data-pack");
    const select = document.querySelector('select[name="pack"]');
    if (!select) return;

    // If value exists in options, select it; otherwise set to "Autre / sur mesure"
    const opts = Array.from(select.options).map(o => o.value);
    if (opts.includes(pack)) select.value = pack;
    else if (opts.includes(`${pack}`)) select.value = `${pack}`;
    else select.value = "Autre / sur mesure";
  });
});

const form = document.getElementById("quoteForm");
const note = document.getElementById("formNote");

function setError(name, msg) {
  const el = document.querySelector(`[data-error-for="${name}"]`);
  if (el) el.textContent = msg || "";
}

function validate(data) {
  let ok = true;

  const name = (data.get("name") || "").trim();
  const email = (data.get("email") || "").trim();
  const city = (data.get("city") || "").trim();
  const arrival = (data.get("arrival") || "").trim();
  const pack = (data.get("pack") || "").trim();
  const message = (data.get("message") || "").trim();

  ["name","email","city","arrival","pack","message"].forEach(k => setError(k,""));
  note.textContent = "";

  if (name.length < 2) { setError("name", "Minimum 2 caractères."); ok = false; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("email", "Email invalide."); ok = false; }
  if (city.length < 2) { setError("city", "Merci d’indiquer une ville/résidence."); ok = false; }
  if (!arrival) { setError("arrival", "Merci d’indiquer une date."); ok = false; }
  if (!pack) { setError("pack", "Merci de choisir un pack."); ok = false; }

  // message is optional but if filled, must be >= 10
  if (message && message.length < 10) { setError("message", "Minimum 10 caractères."); ok = false; }

  return ok;
}

function buildMailto(data) {
  const name = (data.get("name") || "").trim();
  const email = (data.get("email") || "").trim();
  const city = (data.get("city") || "").trim();
  const arrival = (data.get("arrival") || "").trim();
  const pack = (data.get("pack") || "").trim();
  const msg = (data.get("message") || "").trim();

  const opts = data.getAll("opts");
  const optionsLine = opts.length ? opts.join(", ") : "Aucune";

  const subject = `Demande de devis — ${pack} — ${city}`;
  const bodyLines = [
    "Bonjour,",
    "",
    "Je souhaite un devis pour Comme chez toi.",
    "",
    `Nom : ${name}`,
    `Email : ${email}`,
    `Ville / Résidence : ${city}`,
    `Date d’arrivée : ${arrival}`,
    `Pack : ${pack}`,
    `Options (au mois) : ${optionsLine}`,
    "",
    "Infos complémentaires :",
    msg ? msg : "(non renseigné)",
    "",
    "Merci !"
  ];

  const body = bodyLines.join("\n");
  // IMPORTANT: replace the recipient address below with your real email
  const recipient = "contact@commecheztoi.fr";
  return `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

form?.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(form);

  if (!validate(data)) return;

  const href = buildMailto(data);
  note.textContent = "Ouverture de votre email… (pensez à remplacer l’adresse contact@commecheztoi.fr dans script.js).";
  window.location.href = href;
});
