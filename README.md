# Tofu Pickleball storefront

A responsive storefront starter built with plain HTML, CSS, and JavaScript. No build step or package installation is required.

## Run it in VS Code

1. Open this folder in VS Code.
2. In the integrated terminal, run `python -m http.server 8000`.
3. Visit `http://localhost:8000` in your browser.

Run the site through a local web server so it can load the inventory spreadsheet. Opening `index.html` directly is not supported.

## Customize the catalog

Edit `inventory.csv` in Excel to manage paddle prices and stock. Keep the `id,price,stock` header and existing paddle IDs unchanged; prices must be non-negative numbers and stock must be whole numbers of zero or more. Save the file as CSV in the project folder. Every paddle currently has 0 stock and is shown as sold out until its stock is updated. The cart also enforces available stock.

Edit `products.js` to change paddle names, specs, descriptions, categories, variants, and gameplay links. RPM Friction Pro V2 Elongated, RPM Q2 Elongated, RPM Jade Elongated, both Friday Aura Pro Tour Elongated models (MPP and EPP), Selkirk Boomstik ST, and Selkirk OMNI each have a dedicated product page with image zoom and quantity controls. Friction Pro V2 and Q2 offer 14 mm / 16 mm thickness options, while Friday Aura, Boomstik ST, and OMNI have selectable colorways. Add or replace product photos in `images/` and update their paths in `products.js`.

The `used-paddles.html` page has three demo-paddle placeholders. Replace their names, photos, condition details, and contact links as used paddles become available.

The bag, filters, search, product variants, and newsletter confirmation are front-end demo interactions. The bag is shared between the storefront and product pages using browser storage. Checkout and newsletter signup are not connected to payment or email services yet.

The top announcement and homepage highlight banners rotate automatically and can also be navigated with their controls. The homepage banner uses replaceable SVG placeholders in `images/`.
