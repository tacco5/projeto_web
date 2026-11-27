const API = "/api/products";
const money = value => Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const $ = selector => document.querySelector(selector);

let products = [];
let cart = JSON.parse(localStorage.getItem("sportpro-cart") || "[]");
let selectedProduct = null;
let selectedSize = null;
let rotation = 0;
let dragging = false;
let dragStartX = 0;
let currentHeroIndex = 0;
let toastTimer;

const heroProducts = [
  { name: "SportPro Nitro", type: "Energy Unisex Sneakers", price: 599.99, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=90" },
  { name: "SportPro Racer", type: "Tênis Running", price: 399.99, image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=1200&q=90" },
  { name: "SportPro Court", type: "Tênis Casual", price: 279.99, image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=90" },
  { name: "SportPro Flex", type: "Tênis Training", price: 329.99, image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=1200&q=90" }
];

async function loadProducts() {
  try {
    const response = await fetch(API);
    if (!response.ok) throw new Error("Falha ao carregar catálogo");
    products = await response.json();
    renderProducts();
  } catch (error) {
    $("#productGrid").innerHTML = `<p class="loading">Não foi possível carregar os produtos. Confira se o servidor está rodando.</p>`;
    console.error(error);
  }
}

function renderProducts() {
  const query = $("#searchInput").value.trim().toLowerCase();
  const category = $("#categoryFilter").value;
  const sort = $("#sortFilter").value;
  let list = products.filter(p => {
    const matchesText = `${p.name} ${p.type} ${p.category}`.toLowerCase().includes(query);
    const matchesCategory = category === "Todos" || p.category === category;
    return matchesText && matchesCategory;
  });
  if (sort === "low") list.sort((a,b) => a.price - b.price);
  if (sort === "high") list.sort((a,b) => b.price - a.price);

  $("#productGrid").innerHTML = list.length ? list.map(p => `
    <article class="product-card">
      ${p.badge ? `<span class="badge">${escapeHTML(p.badge)}</span>` : ""}
      <img class="product-image" src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" data-view="${p.id}" onerror="this.src='https://placehold.co/600x400/171a1e/ffffff?text=SportPro'">
      <div class="product-info">
        <h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.type)}</p>
        <div class="product-price">${money(p.price)}</div>
        <div class="rating">★ <span>${Number(p.rating).toFixed(1)} (${Number(p.reviews).toLocaleString("pt-BR")})</span></div>
      </div>
      <button class="add-circle" data-add="${p.id}" aria-label="Adicionar ${escapeHTML(p.name)}">+</button>
    </article>`).join("") : `<p class="loading">Nenhum produto encontrado.</p>`;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[char]));
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}

function addToCart(product, size) {
  const existing = cart.find(item => item.id === product.id && item.size === size);
  if (existing) existing.quantity++;
  else cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, size, quantity: 1 });
  saveCart();
  showToast(`${product.name} adicionado ao carrinho`);
}

function saveCart() {
  localStorage.setItem("sportpro-cart", JSON.stringify(cart));
  renderCart();
}

function renderCart() {
  const count = cart.reduce((sum,item) => sum + item.quantity, 0);
  $("#cartCount").textContent = count;
  $("#cartItems").innerHTML = cart.length ? cart.map(item => `
    <div class="cart-line">
      <img src="${escapeHTML(item.image)}" alt="">
      <div><h3>${escapeHTML(item.name)}</h3><p>Tamanho: ${escapeHTML(item.size)} · ${money(item.price)}</p>
        <div class="qty"><button data-qty="${item.id}|${item.size}|-1">−</button><span>${item.quantity}</span><button data-qty="${item.id}|${item.size}|1">+</button></div>
      </div>
      <button class="remove" data-remove="${item.id}|${item.size}" aria-label="Remover">×</button>
    </div>`).join("") : `<div class="empty-cart">Seu carrinho está vazio.<br><br>Encontre seu próximo favorito.</div>`;
  const total = cart.reduce((sum,item) => sum + item.price * item.quantity, 0);
  $("#cartSubtotal").textContent = money(total);
}

function openCart() {
  $("#cartDrawer").classList.add("open");
  $("#overlay").classList.add("show");
}
function closePanels() {
  $("#cartDrawer").classList.remove("open");
  $("#overlay").classList.remove("show");
}

async function openProduct(id) {
  try {
    const response = await fetch(`${API}/${id}`);
    if (!response.ok) throw new Error("Produto não encontrado");
    selectedProduct = await response.json();
    selectedSize = null;
    rotation = 0;
    $("#detailImage").src = selectedProduct.image;
    $("#detailImage").alt = selectedProduct.name;
    $("#detailImage").style.transform = "rotateY(0deg) rotate(-12deg)";
    $("#detailCategory").textContent = `SPORTPRO / ${selectedProduct.category.toUpperCase()}`;
    $("#detailName").textContent = selectedProduct.name;
    $("#detailRating").innerHTML = `★★★★★ <span>${Number(selectedProduct.rating).toFixed(1)} (${selectedProduct.reviews})</span>`;
    $("#detailPrice").textContent = money(selectedProduct.price);
    $("#detailDescription").textContent = selectedProduct.description;
    $("#sizeOptions").innerHTML = (selectedProduct.sizes || [38,39,40,41,42]).map(size => `<button class="size-option" data-size="${escapeHTML(size)}">${escapeHTML(size)}</button>`).join("");
    $("#productModal").classList.add("open");
    $("#productModal").setAttribute("aria-hidden", "false");
    $("#overlay").classList.add("show");
  } catch (error) { showToast(error.message); }
}

function closeModal() {
  $("#productModal").classList.remove("open");
  $("#productModal").setAttribute("aria-hidden", "true");
  if (!$("#cartDrawer").classList.contains("open")) $("#overlay").classList.remove("show");
}

function rotateBy(amount) {
  rotation = (rotation + amount + 360) % 360;
  $("#detailImage").style.transform = `rotateY(${rotation}deg) rotate(-12deg)`;
}

function changeHero(direction) {
  currentHeroIndex = (currentHeroIndex + direction + heroProducts.length) % heroProducts.length;
  const item = heroProducts[currentHeroIndex];
  $("#heroImage").src = item.image;
  $(".hero-product h1").innerHTML = `${escapeHTML(item.name.split(" ")[0])} <em>${escapeHTML(item.name.split(" ").slice(1).join(" "))}</em>`;
  $(".hero-product p").textContent = item.type;
  $(".hero-product>strong").textContent = money(item.price);
  document.querySelectorAll(".slider-dots i").forEach((dot,index) => dot.classList.toggle("active", index === currentHeroIndex));
}

$("#productGrid").addEventListener("click", event => {
  const add = event.target.closest("[data-add]");
  const view = event.target.closest("[data-view]");
  if (add) {
    const product = products.find(p => p.id === Number(add.dataset.add));
    addToCart(product, product.sizes?.[0] || "Único");
  }
  if (view) openProduct(Number(view.dataset.view));
});
$("#searchInput").addEventListener("input", renderProducts);
$("#categoryFilter").addEventListener("change", renderProducts);
$("#sortFilter").addEventListener("change", renderProducts);
$("#cartOpen").addEventListener("click", openCart);
$("#cartClose").addEventListener("click", closePanels);
$("#overlay").addEventListener("click", () => { closePanels(); closeModal(); });
$("#modalClose").addEventListener("click", closeModal);
$("#sizeOptions").addEventListener("click", event => {
  const button = event.target.closest("[data-size]");
  if (!button) return;
  selectedSize = button.dataset.size;
  document.querySelectorAll(".size-option").forEach(item => item.classList.toggle("selected", item === button));
});
$("#detailAdd").addEventListener("click", () => {
  if (!selectedProduct) return;
  if (selectedSize === null) return showToast("Selecione um tamanho primeiro.");
  addToCart(selectedProduct, selectedSize);
  closeModal();
});
$("#cartItems").addEventListener("click", event => {
  const qtyButton = event.target.closest("[data-qty]");
  const removeButton = event.target.closest("[data-remove]");
  if (qtyButton) {
    const [id,size,delta] = qtyButton.dataset.qty.split("|");
    const item = cart.find(p => p.id === Number(id) && String(p.size) === size);
    if (item) item.quantity += Number(delta);
    cart = cart.filter(p => p.quantity > 0);
    saveCart();
  }
  if (removeButton) {
    const [id,size] = removeButton.dataset.remove.split("|");
    cart = cart.filter(p => !(p.id === Number(id) && String(p.size) === size));
    saveCart();
  }
});
$("#checkoutBtn").addEventListener("click", () => {
  if (!cart.length) return showToast("Adicione produtos antes de finalizar.");
  showToast("Checkout demonstrativo: integração de pagamento não configurada.");
});
$("#heroPrev").addEventListener("click", () => changeHero(-1));
$("#heroNext").addEventListener("click", () => changeHero(1));
$("#heroExplore").addEventListener("click", () => openProduct(products[0]?.id || 1));
$("#rotateLeft").addEventListener("click", () => rotateBy(-30));
$("#rotateRight").addEventListener("click", () => rotateBy(30));
$("#viewerStage").addEventListener("pointerdown", event => {
  dragging = true; dragStartX = event.clientX; $("#viewerStage").setPointerCapture(event.pointerId);
});
$("#viewerStage").addEventListener("pointermove", event => {
  if (!dragging) return;
  const delta = event.clientX - dragStartX;
  if (Math.abs(delta) > 2) { rotateBy(delta * .7); dragStartX = event.clientX; }
});
$("#viewerStage").addEventListener("pointerup", () => dragging = false);
$("#viewerStage").addEventListener("pointercancel", () => dragging = false);
$("#menuToggle").addEventListener("click", () => $("#mainNav").classList.toggle("open"));
$("#mainNav").addEventListener("click", event => {
  const link = event.target.closest("[data-category]");
  if (!link) return;
  $("#categoryFilter").value = link.dataset.category;
  renderProducts();
  $("#mainNav").classList.remove("open");
});
$("#accountBtn").addEventListener("click", () => showToast("Área do cliente: cadastro e login podem ser adicionados em outra etapa."));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") { closePanels(); closeModal(); }
});

renderCart();
loadProducts();
