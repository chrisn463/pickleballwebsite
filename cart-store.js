window.tofuCart = (() => {
  const storageKey = "tofu-pickleball-cart";

  function getItems() {
    const items = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(items)) {
      throw new Error("Saved shopping bag data is invalid.");
    }
    return items;
  }

  function save(items) {
    localStorage.setItem(storageKey, JSON.stringify(items));
  }

  function getProduct(productId) {
    const product = window.TOFU_PRODUCTS.find((item) => item.id === productId);
    if (!product) throw new Error(`Unknown paddle: ${productId}`);
    return product;
  }

  function add(productId, variantId, quantity) {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new RangeError("Quantity must be a positive whole number.");
    }

    const items = getItems();
    const product = getProduct(productId);
    const productQuantity = items
      .filter((item) => item.productId === productId)
      .reduce((sum, item) => sum + item.quantity, 0);
    if (productQuantity + quantity > product.stock) {
      throw new RangeError(product.stock === 0 ? "This paddle is sold out." : `Only ${product.stock - productQuantity} in stock.`);
    }

    const existing = items.find((item) => item.productId === productId && item.variantId === variantId);
    if (existing) existing.quantity += quantity;
    else items.push({ productId, variantId, quantity });
    save(items);
    return items;
  }

  function setQuantity(productId, variantId, quantity) {
    const items = getItems();
    const index = items.findIndex((item) => item.productId === productId && item.variantId === variantId);
    if (index < 0) return items;

    if (quantity <= 0) items.splice(index, 1);
    else if (Number.isInteger(quantity)) {
      const product = getProduct(productId);
      const otherVariantQuantity = items
        .filter((item, itemIndex) => itemIndex !== index && item.productId === productId)
        .reduce((sum, item) => sum + item.quantity, 0);
      if (quantity + otherVariantQuantity > product.stock) {
        throw new RangeError(product.stock === 0 ? "This paddle is sold out." : `Only ${product.stock - otherVariantQuantity} in stock.`);
      }
      items[index].quantity = quantity;
    }
    else throw new RangeError("Quantity must be a whole number.");

    save(items);
    return items;
  }

  return { getItems, add, setQuantity };
})();
