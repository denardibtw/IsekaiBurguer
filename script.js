const menu = [
  { id: "shogun-smash", name: "Shogun Smash", price: 34.9, category: "burgers", photo: "photo-smash", tag: "Mais pedido", tagClass: "gold", description: "Dois smash de 90g, cheddar, cebola caramelizada e maionese da casa no brioche." },
  { id: "kitsune-crispy", name: "Kitsune Crispy", price: 32.9, category: "burgers", photo: "photo-kitsune", tag: "Crocante", tagClass: "cyan", description: "Frango super crocante, coleslaw roxo, folhas e molho picante kitsune no brioche." },
  { id: "portal-teriyaki", name: "Portal Teriyaki", price: 37.9, category: "burgers", photo: "photo-teriyaki", tag: "Classe S", tagClass: "gold", description: "Blend 160g, queijo, cogumelos, cebolinha, gergelim e teriyaki artesanal." },
  { id: "kaiju-bacon", name: "Kaiju Bacon", price: 39.9, category: "burgers", photo: "photo-kaiju", tag: "Gigante", tagClass: "", description: "Blend 180g, cheddar, muito bacon, onion rings e barbecue defumado." },
  { id: "batata-katana", name: "Batata Katana", price: 16.9, category: "sides", photo: "photo-smash", tag: "Acompanhamento", tagClass: "cyan", description: "Batatas finas e crocantes com furikake da casa e maionese de alho." },
  { id: "onion-dojo", name: "Onion Dojo", price: 18.9, category: "sides", photo: "photo-kaiju", tag: "Crocante", tagClass: "", description: "Anéis de cebola empanados e molho agridoce levemente picante." },
  { id: "pocao-yuzu", name: "Poção de Yuzu", price: 12.9, category: "drinks", photo: "photo-kitsune", tag: "Refrescante", tagClass: "cyan", description: "Soda cítrica artesanal de yuzu com gelo e toque de limão." },
  { id: "cha-sakura", name: "Chá Sakura", price: 10.9, category: "drinks", photo: "photo-teriyaki", tag: "Gelado", tagClass: "", description: "Chá gelado de frutas vermelhas com notas florais e pouco açúcar." }
];

const money = value => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const menuGrid = document.querySelector("#menu-grid");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartFooter = document.querySelector("#cart-footer");
const cartTotal = document.querySelector("#cart-total");
const countBadges = document.querySelectorAll(".cart-count");
const drawer = document.querySelector(".cart-drawer");
const toast = document.querySelector(".toast");
let cart = JSON.parse(localStorage.getItem("isekai-cart") || "{}");

function renderMenu(filter = "all") {
  menuGrid.innerHTML = menu.map(item => `
    <article class="menu-card" data-category="${item.category}" ${filter !== "all" && filter !== item.category ? "hidden" : ""}>
      <div class="menu-photo">
        <div class="burger-photo ${item.photo}" role="img" aria-label="${item.name}"></div>
        <span class="tag ${item.tagClass}">${item.tag}</span>
      </div>
      <div class="menu-content">
        <div class="menu-title-line"><h3>${item.name}</h3><strong>${money(item.price)}</strong></div>
        <p>${item.description}</p>
        <button class="add-button" type="button" data-add="${item.id}">Adicionar ao pedido +</button>
      </div>
    </article>
  `).join("");
}

function saveCart() {
  localStorage.setItem("isekai-cart", JSON.stringify(cart));
}

function itemById(id) {
  return menu.find(item => item.id === id);
}

function addItem(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
  showToast(`${itemById(id).name} entrou no inventário`);
}

function changeQuantity(id, change) {
  cart[id] = (cart[id] || 0) + change;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  renderCart();
}

function renderCart() {
  const entries = Object.entries(cart).filter(([id, qty]) => itemById(id) && qty > 0);
  const itemCount = entries.reduce((sum, [, qty]) => sum + qty, 0);
  const total = entries.reduce((sum, [id, qty]) => sum + itemById(id).price * qty, 0);

  countBadges.forEach(badge => {
    badge.textContent = itemCount;
    badge.setAttribute("aria-label", `${itemCount} ${itemCount === 1 ? "item" : "itens"}`);
  });
  cartEmpty.hidden = entries.length > 0;
  cartFooter.hidden = entries.length === 0;
  cartTotal.textContent = money(total);
  cartItems.innerHTML = entries.map(([id, qty]) => {
    const item = itemById(id);
    return `
      <div class="cart-item">
        <div class="cart-thumb burger-photo ${item.photo}" role="img" aria-label=""></div>
        <div>
          <b>${item.name}</b><small>${money(item.price * qty)}</small>
          <div class="quantity">
            <button type="button" data-quantity="${id}" data-change="-1" aria-label="Diminuir ${item.name}">−</button>
            <span aria-label="Quantidade">${qty}</span>
            <button type="button" data-quantity="${id}" data-change="1" aria-label="Aumentar ${item.name}">+</button>
          </div>
        </div>
        <button class="remove" type="button" data-remove="${id}" aria-label="Remover ${item.name}">×</button>
      </div>
    `;
  }).join("");
}

function openCart() {
  document.body.classList.add("cart-open");
  drawer.setAttribute("aria-hidden", "false");
  setTimeout(() => drawer.querySelector("[data-close-cart]").focus(), 200);
}

function closeCart() {
  document.body.classList.remove("cart-open");
  drawer.setAttribute("aria-hidden", "true");
}

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function checkout() {
  const entries = Object.entries(cart).filter(([id, qty]) => itemById(id) && qty > 0);
  if (!entries.length) return;
  const name = document.querySelector("#customer-name").value.trim();
  const total = entries.reduce((sum, [id, qty]) => sum + itemById(id).price * qty, 0);
  const lines = entries.map(([id, qty]) => `• ${qty}x ${itemById(id).name} — ${money(itemById(id).price * qty)}`);
  const message = [
    "🍔 *NOVO PEDIDO — ISEKAI BURGUER*",
    "",
    name ? `Aventureiro(a): ${name}` : "Aventureiro(a): não informado",
    "",
    ...lines,
    "",
    `*Total dos itens: ${money(total)}*`,
    "",
    "Gostaria de confirmar o pedido e informar entrega/retirada e pagamento."
  ].join("\n");
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
}

document.addEventListener("click", event => {
  const add = event.target.closest("[data-add]");
  const quantity = event.target.closest("[data-quantity]");
  const remove = event.target.closest("[data-remove]");
  if (add) addItem(add.dataset.add);
  if (quantity) changeQuantity(quantity.dataset.quantity, Number(quantity.dataset.change));
  if (remove) changeQuantity(remove.dataset.remove, -999);
  if (event.target.closest("[data-open-cart]")) openCart();
  if (event.target.closest("[data-close-cart]")) closeCart();
});

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(item => item.classList.remove("is-active"));
    button.classList.add("is-active");
    const filter = button.dataset.filter;
    document.querySelectorAll(".menu-card").forEach(card => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });
  });
});

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
menuToggle.addEventListener("click", () => {
  const open = mainNav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
mainNav.addEventListener("click", () => {
  mainNav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeCart();
});
document.querySelector("#checkout").addEventListener("click", checkout);
document.querySelector("#year").textContent = new Date().getFullYear();
window.addEventListener("scroll", () => document.querySelector(".site-header").classList.toggle("is-scrolled", scrollY > 90), { passive: true });

renderMenu();
renderCart();
