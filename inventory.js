function parseInventory(csv) {
  const lines = csv.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  const headers = lines.shift().split(",").map((value) => value.trim());
  if (headers.join(",") !== "id,price,stock") {
    throw new Error("Inventory spreadsheet must have id,price,stock columns.");
  }

  const inventory = new Map();
  for (const [index, line] of lines.entries()) {
    const [id, priceValue, stockValue, ...extra] = line.split(",").map((value) => value.trim());
    const price = Number(priceValue);
    const stock = Number(stockValue);
    if (!id || extra.length || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
      throw new Error(`Invalid inventory spreadsheet row ${index + 2}.`);
    }
    if (inventory.has(id)) throw new Error(`Duplicate inventory entry for ${id}.`);
    inventory.set(id, { price, stock });
  }

  for (const product of window.TOFU_PRODUCTS) {
    const item = inventory.get(product.id);
    if (!item) throw new Error(`Inventory spreadsheet is missing ${product.id}.`);
    product.price = item.price;
    product.stock = item.stock;
  }
  if (inventory.size !== window.TOFU_PRODUCTS.length) {
    throw new Error("Inventory spreadsheet contains unknown paddle IDs.");
  }
}

window.TOFU_INVENTORY_READY = fetch("inventory.csv")
  .then((response) => {
    if (!response.ok) throw new Error(`Inventory spreadsheet request failed: ${response.status}`);
    return response.text();
  })
  .then(parseInventory);
