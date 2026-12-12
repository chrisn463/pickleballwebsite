const products = window.TOFU_PRODUCTS;

const productGrid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#product-search");
const noResults = document.querySelector("#no-results");
const productCount = document.querySelector("#product-count");
const cartCount = document.querySelector("#cart-count");
const cartDrawer = document.querySelector("#cart-drawer");
const backdrop = document.querySelector("#drawer-backdrop");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartSummary = document.querySelector("#cart-summary");
const toast = document.querySelector("#toast");
let activeFilter = "all";
let toastTimeout;

function paddleArtwork(colors, label, className = "") {
  const [face, grip, detail] = colors;
  const gradientId = `face-${face.replace("#", "")}`;
  return `<svg class="paddle-svg ${className}" viewBox="0 0 150 230" role="img" aria-label="${label} paddle illustration">
    <defs>
      <linearGradient id="${gradientId}" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stop-color="${face}"/>
        <stop offset="1" stop-color="${detail}"/>
      </linearGradient>
    </defs>
    <path d="M56 147h38v65c0 8-6 14-14 14H70c-8 0-14-6-14-14z" fill="${grip}"/>
    <path d="M61 153h28v55H61z" fill="none" stroke="rgba(255,255,255,.32)" stroke-width="1"/>
    <path d="M39 18c-18 17-28 41-28 69 0 38 25 64 64 64s64-26 64-64c0-28-10-52-28-69-8-8-18-11-36-11S47 10 39 18z" fill="url(#${gradientId})" stroke="${detail}" stroke-width="4"/>
    <path d="M42 25c-14 14-22 35-22 59 0 31 18 51 49 55" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
    <text x="75" y="76" text-anchor="middle" fill="${grip}" font-family="Arial, sans-serif" font-size="15" font-weight="700" letter-spacing="2">${label}</text>
    <path d="M75 90l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" fill="${grip}"/>
    <text x="75" y="137" text-anchor="middle" fill="${grip}" font-family="Arial, sans-serif" font-size="5" font-weight="700" letter-spacing="1.5">PLAY YOUR WAY</text>
  </svg>`;
}

function getDefaultVariant(product) {
  if (product.colorways) {
    const defaultColorway = product.colorways[0];
    const defaultThickness = product.thicknesses?.[product.thicknesses.length - 1];
    const variantId = defaultThickness ? `${defaultColorway.id}:${defaultThickness}` : defaultColorway.id;
    return getProductVariant(product, variantId);
  }

  if (product.thicknesses?.length) {
    return getProductVariant(product, `default:${product.thicknesses[product.thicknesses.length - 1]}`);
  }

  return product.variants?.[0] || {
    id: "default",
    name: "",
    images: product.images,
  };
}

function getProductVariant(product, variantId) {
  if (product.colorways) {
    const [colorwayId, thicknessValue] = variantId.split(":");
    const colorway = product.colorways.find((option) => option.id === colorwayId) || product.colorways[0];
    const thicknesses = product.thicknesses || [];
    const thickness = thicknesses.includes(Number(thicknessValue))
      ? Number(thicknessValue)
      : thicknesses.length
        ? thicknesses[thicknesses.length - 1]
        : null;
    return {
      id: variantId,
      name: thickness ? `${colorway.name} · ${thickness} mm` : colorway.name,
      images: colorway.images,
    };
  }

  if (product.thicknesses?.length) {
    const [, thicknessValue] = variantId.split(":");
    const thickness = product.thicknesses.includes(Number(thicknessValue))
      ? Number(thicknessValue)
      : product.thicknesses[product.thicknesses.length - 1];
    return {
      id: variantId,
      name: `${thickness} mm`,
      images: product.images,
    };
  }

  return product.variants?.find((variant) => variant.id === variantId) || getDefaultVariant(product);
}

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const visibleProducts = products.filter((product) => {
    const matchesFilter = activeFilter === "all" || product.category === activeFilter;
    const matchesSearch = `${product.name} ${product.meta} ${product.description} ${product.category}`.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });

  productGrid.innerHTML = visibleProducts.map((product) => {
    const variant = getDefaultVariant(product);
    const imageMarkup = variant.images
      ? `<img class="product-photo product-photo-front" src="${variant.images.front}" alt="${product.name} — ${variant.name || "front view"}">
         <img class="product-photo product-photo-right" src="${variant.images.right}" alt="" aria-hidden="true">`
      : paddleArtwork(product.colors, product.paddleLabel);
    const detailLink = product.detailUrl
      ? `<a class="detail-link" href="${product.detailUrl}">View details ↗</a>`
      : "";

    return `
      <article class="product-card">
        <div class="product-art">
          <span class="product-art-orbit" aria-hidden="true"></span>
          ${imageMarkup}
          ${product.stock === 0 ? '<span class="stock-badge">Sold out</span>' : ""}
        </div>
        <div class="product-details">
          <div class="product-topline">
            <h3 class="product-name">${product.detailUrl ? `<a href="${product.detailUrl}">${product.name}</a>` : product.name}</h3>
            <span class="product-price">$${product.price}</span>
          </div>
          <p class="product-meta">${product.meta}</p>
          <div class="product-card-actions">
            <button class="add-button" type="button" data-add="${product.id}" data-variant="${variant.id}" ${product.stock === 0 ? "disabled" : ""}>${product.stock === 0 ? "Sold out" : 'Add to bag <span aria-hidden="true">+</span>'}</button>
            <a class="video-link" href="${product.videoUrl}" target="_blank" rel="noopener noreferrer">▶ Watch gameplay</a>
            ${detailLink}
          </div>
        </div>
      </article>
    `;
  }).join("");

  noResults.hidden = visibleProducts.length > 0;
  productCount.textContent = String(visibleProducts.length).padStart(2, "0");
}

function openCart() {
  cartDrawer.hidden = false;
  backdrop.hidden = false;
  document.querySelector("#cart-close").focus();
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer.hidden = true;
  backdrop.hidden = true;
  document.body.style.overflow = "";
  document.querySelector("#cart-open").focus();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("visible"), 2600);
}

function renderCart() {
  const lineItems = window.tofuCart.getItems();
  const totalQuantity = lineItems.reduce((sum, item) => sum + item.quantity, 0);
  const total = lineItems.reduce((sum, item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    return sum + product.price * item.quantity;
  }, 0);

  cartCount.textContent = String(totalQuantity);
  cartEmpty.hidden = totalQuantity > 0;
  cartSummary.hidden = totalQuantity === 0;
  cartItems.innerHTML = lineItems.map((item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    const variant = getProductVariant(product, item.variantId);
    const productQuantity = lineItems
      .filter((cartItem) => cartItem.productId === product.id)
      .reduce((sum, cartItem) => sum + cartItem.quantity, 0);
    const variantLabel = variant.name ? `<p class="cart-line-variant">${variant.name}</p>` : "";
    const imageMarkup = variant.images
      ? `<img class="cart-product-image" src="${variant.images.front}" alt="">`
      : paddleArtwork(product.colors, product.paddleLabel);

    return `<div class="cart-line">
      <div class="cart-thumb">${imageMarkup}</div>
      <div>
        <h3 class="cart-line-name">${product.name}</h3>
        ${variantLabel}
        <p class="cart-line-price">$${product.price} each</p>
        <div class="quantity-control" aria-label="${product.name} quantity">
          <button type="button" data-product="${product.id}" data-variant="${variant.id}" data-change="-1" aria-label="Remove one ${product.name}">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-product="${product.id}" data-variant="${variant.id}" data-change="1" aria-label="Add one ${product.name}" ${productQuantity >= product.stock ? "disabled" : ""}>+</button>
        </div>
        ${product.stock === 0 ? '<p class="cart-line-stock">Sold out</p>' : ""}
      </div>
      <span class="cart-line-total">$${product.price * item.quantity}</span>
    </div>`;
  }).join("");
  document.querySelector("#cart-total").textContent = `$${total}`;
}

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach((filterButton) => {
      const selected = filterButton === button;
      filterButton.classList.toggle("active", selected);
      filterButton.setAttribute("aria-pressed", String(selected));
    });
    renderProducts();
  });
});

searchInput.addEventListener("input", renderProducts);

productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (!addButton) return;

  const id = addButton.dataset.add;
  const variantId = addButton.dataset.variant;
  const product = products.find((candidate) => candidate.id === id);
  const inBag = window.tofuCart.getItems()
    .filter((item) => item.productId === id)
    .reduce((sum, item) => sum + item.quantity, 0);
  if (inBag >= product.stock) {
    showToast(product.stock === 0 ? "This paddle is sold out." : `Only ${product.stock} in stock.`);
    return;
  }
  window.tofuCart.add(id, variantId, 1);
  renderCart();
  showToast(`${product.name} added to your bag.`);
});

cartItems.addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-change]");
  if (!quantityButton) return;

  const id = quantityButton.dataset.product;
  const variantId = quantityButton.dataset.variant;
  const item = window.tofuCart.getItems().find((cartItem) => cartItem.productId === id && cartItem.variantId === variantId);
  const nextQuantity = item.quantity + Number(quantityButton.dataset.change);
  if (nextQuantity > item.quantity) {
    const product = products.find((candidate) => candidate.id === id);
    const productQuantity = window.tofuCart.getItems()
      .filter((cartItem) => cartItem.productId === id)
      .reduce((sum, cartItem) => sum + cartItem.quantity, 0);
    if (productQuantity >= product.stock) {
      showToast(product.stock === 0 ? "This paddle is sold out." : `Only ${product.stock} in stock.`);
      return;
    }
  }
  window.tofuCart.setQuantity(id, variantId, nextQuantity);
  renderCart();
});

document.querySelector("#cart-open").addEventListener("click", openCart);
document.querySelector("#cart-close").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);
document.querySelector("#empty-shop-link").addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !cartDrawer.hidden) closeCart();
});
document.querySelector("#checkout-button").addEventListener("click", () => {
  showToast("Checkout isn't connected yet. Add your payment provider to start selling.");
});
document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector("#newsletter-note").textContent = "Thanks for joining Tofu Pickleball!";
  event.currentTarget.reset();
});

window.TOFU_INVENTORY_READY.then(() => {
  renderProducts();
  renderCart();
  if (new URLSearchParams(window.location.search).get("cart") === "open") openCart();
}).catch((error) => {
  console.error("Could not load paddle pricing and inventory.", error);
  const inventoryError = document.querySelector("#inventory-error");
  inventoryError.textContent = "Paddle pricing and inventory couldn't be loaded. Please try again later.";
  inventoryError.hidden = false;
});
