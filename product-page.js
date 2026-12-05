const productId = document.body.dataset.productId;
const product = window.TOFU_PRODUCTS.find((item) => item.id === productId);
if (!product || (!product.colorways && !product.images)) {
  throw new Error(`Product page data is missing for: ${productId}`);
}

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
    quantityInput.value = String(Math.max(1, quantity + Number(button.dataset.quantityStep)));
    quantityInput.setCustomValidity("");
  });
});

quantityInput.addEventListener("input", () => quantityInput.setCustomValidity(""));
document.querySelector("#pdp-add").addEventListener("click", () => {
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
