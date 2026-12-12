const productId = document.body.dataset.productId;
const product = window.TOFU_PRODUCTS.find((item) => item.id === productId);
if (!product || (!product.colorways && !product.images)) {
  throw new Error(`Product page data is missing for: ${productId}`);
}

const addButton = document.querySelector("#pdp-add");
addButton.disabled = true;
const hasColorways = Boolean(product.colorways && product.colorways.length);
const mainImage = document.querySelector("#pdp-main-image");
const quantityInput = document.querySelector("#pdp-quantity");
const zoomDialog = document.querySelector("#image-zoom-dialog");
const zoomedImage = document.querySelector("#zoomed-image");
const toast = document.querySelector("#pdp-toast");
const colorwayOptions = document.querySelector("#colorway-options");
const thicknessOptions = document.querySelector("#thickness-options");
let selectedColorway = hasColorways
  ? product.colorways[0]
  : { id: "default", name: "", images: product.images };
let selectedThickness = product.thicknesses?.[product.thicknesses.length - 1] || null;
let selectedImage = "front";
let toastTimeout;

function updateImage() {
  const imagePath = selectedColorway.images[selectedImage];
  const colorwayLabel = selectedColorway.name ? `, ${selectedColorway.name} colorway` : "";
  const thicknessLabel = selectedThickness ? `, ${selectedThickness} mm` : "";
  mainImage.src = imagePath;
  mainImage.alt = `${product.name}${colorwayLabel}${thicknessLabel}, ${selectedImage === "front" ? "front" : "angled"} view`;

  document.querySelectorAll(".pdp-thumbnail").forEach((button) => {
    const selected = button.dataset.image === selectedImage;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
    button.querySelector("img").src = selectedColorway.images[button.dataset.image];
  });
}

function updateOptions() {
  if (hasColorways) {
    document.querySelectorAll("[data-colorway]").forEach((button) => {
      const selected = button.dataset.colorway === selectedColorway.id;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }
  if (selectedThickness !== null) {
    document.querySelectorAll("[data-thickness]").forEach((button) => {
      const selected = Number(button.dataset.thickness) === selectedThickness;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    document.querySelector("#selected-thickness").textContent = `${selectedThickness} mm`;
  }

  const selectedVariantName = document.querySelector("#selected-variant-name");
  if (selectedVariantName) selectedVariantName.textContent = selectedColorway.name;
  updateImage();
}

function updateCartCount() {
  const count = window.tofuCart.getItems().reduce((sum, item) => sum + item.quantity, 0);
  document.querySelector("#cart-count").textContent = String(count);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("visible"), 2600);
}

if (hasColorways) {
  colorwayOptions.innerHTML = product.colorways.map((colorway) => `
    <button class="variant-option" type="button" data-colorway="${colorway.id}" aria-pressed="false">
      <span class="variant-swatch ${colorway.swatch}" aria-hidden="true"></span>
      <span>${colorway.name}</span>
    </button>
  `).join("");
} else {
  document.querySelector(".colorway-picker")?.remove();
}

if (selectedThickness !== null) {
  thicknessOptions.innerHTML = product.thicknesses.map((thickness) => `
    <button class="variant-option thickness-option" type="button" data-thickness="${thickness}" aria-pressed="false">${thickness} mm</button>
  `).join("");
} else {
  document.querySelector(".thickness-picker")?.remove();
}

if (hasColorways) {
  colorwayOptions.addEventListener("click", (event) => {
    const button = event.target.closest("[data-colorway]");
    if (!button) return;

    selectedColorway = product.colorways.find((colorway) => colorway.id === button.dataset.colorway);
    if (!selectedColorway) throw new Error(`Unknown ${product.name} colorway: ${button.dataset.colorway}`);
    updateOptions();
  });
}

thicknessOptions?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-thickness]");
  if (!button) return;

  selectedThickness = Number(button.dataset.thickness);
  if (!product.thicknesses.includes(selectedThickness)) {
    throw new Error(`Unsupported ${product.name} thickness: ${button.dataset.thickness}`);
  }
  updateOptions();
});

document.querySelectorAll(".pdp-thumbnail").forEach((button) => {
  button.addEventListener("click", () => {
    selectedImage = button.dataset.image;
    updateImage();
  });
});

document.querySelectorAll("[data-quantity-step]").forEach((button) => {
  button.addEventListener("click", () => {
    const quantity = Number.parseInt(quantityInput.value, 10) || 1;
    const maxQuantity = Number.isInteger(product.stock) ? product.stock : Number.MAX_SAFE_INTEGER;
    quantityInput.value = String(Math.max(1, Math.min(maxQuantity, quantity + Number(button.dataset.quantityStep))));
    quantityInput.setCustomValidity("");
  });
});

quantityInput.addEventListener("input", () => quantityInput.setCustomValidity(""));
addButton.addEventListener("click", () => {
  if (product.stock === 0) {
    showToast("This paddle is sold out.");
    return;
  }
  if (!Number.isInteger(product.stock)) return;
  if (!quantityInput.checkValidity()) {
    quantityInput.reportValidity();
    return;
  }

  const quantity = Number(quantityInput.value);
  if (!Number.isInteger(quantity) || quantity < 1) {
    quantityInput.setCustomValidity("Enter a whole number greater than zero.");
    quantityInput.reportValidity();
    return;
  }

  const variantId = selectedThickness === null
    ? selectedColorway.id
    : `${selectedColorway.id}:${selectedThickness}`;
  const inBag = window.tofuCart.getItems()
    .filter((item) => item.productId === product.id)
    .reduce((sum, item) => sum + item.quantity, 0);
  if (inBag + quantity > product.stock) {
    showToast(`Only ${Math.max(0, product.stock - inBag)} in stock.`);
    return;
  }
  window.tofuCart.add(product.id, variantId, quantity);
  updateCartCount();
  const itemName = selectedColorway.name || product.name;
  const thicknessLabel = selectedThickness === null ? "" : ` · ${selectedThickness} mm`;
  showToast(`${quantity} ${itemName}${thicknessLabel} ${quantity === 1 ? "paddle" : "paddles"} added to your bag.`);
});

document.querySelector("#zoom-open").addEventListener("click", () => {
  zoomedImage.src = mainImage.src;
  zoomedImage.alt = mainImage.alt;
  zoomDialog.showModal();
});
document.querySelector("#zoom-close").addEventListener("click", () => zoomDialog.close());
zoomDialog.addEventListener("click", (event) => {
  if (event.target === zoomDialog) zoomDialog.close();
});

document.querySelector("#pdp-description-copy").innerHTML = product.description;
updateCartCount();
updateOptions();

window.TOFU_INVENTORY_READY.then(() => {
  document.querySelector("#pdp-price").textContent = String(product.price);
  const stockStatus = document.createElement("p");
  stockStatus.className = "pdp-stock-status";
  stockStatus.setAttribute("role", "status");
  stockStatus.textContent = product.stock === 0 ? "Sold out" : `${product.stock} in stock`;
  document.querySelector(".pdp-price").insertAdjacentElement("afterend", stockStatus);
  quantityInput.max = String(product.stock);
  document.querySelector(".quantity-picker").hidden = product.stock === 0;
  if (product.stock === 0) {
    addButton.textContent = "Sold out";
    return;
  }
  addButton.disabled = false;
}).catch((error) => {
  console.error("Could not load paddle pricing and inventory.", error);
  const addButton = document.querySelector("#pdp-add");
  addButton.disabled = true;
  const stockStatus = document.createElement("p");
  stockStatus.className = "pdp-stock-status inventory-error";
  stockStatus.setAttribute("role", "alert");
  stockStatus.textContent = "Pricing and inventory are unavailable. Please try again later.";
  document.querySelector(".pdp-price").insertAdjacentElement("afterend", stockStatus);
});
