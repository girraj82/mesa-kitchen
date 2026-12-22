# Mesa | Mexican Kitchen

[Open the live demo](https://girraj82.github.io/mesa-kitchen/) · Portfolio project by [Giriraj Lodha](https://github.com/girraj82)

Search 42 dishes, filter by category, adjust the bag, choose a table and place a simulated order. No payments or deliveries.

## Live architecture

GitHub Pages serves the storefront from docs. Checkout calls the Supabase Data API over HTTPS. The PostgreSQL function in backend.sql validates dish IDs, quantities and table numbers, calculates the total using server prices and saves the receipt in a private table with row-level security. Each guest can submit up to ten orders per minute.

The bag and a random guest identifier stay in browser storage. Only its hash is stored alongside orders in PostgreSQL. The identifier allows access to the latest 30 receipts. Clearing browser storage loses that access. This is a demo without account recovery. The client uses a publishable key. Never put a service key in the site.

## Development

Run `node server.mjs` with Node.js 26 and visit http://127.0.0.1:37892. The local server uses SQLite and a seven-day guest cookie. Run `node test.mjs` for isolated tests. Run `node test-live.mjs` to exercise the configured Supabase project. This writes one demo receipt.

To host your own copy, run backend.sql in a fresh Supabase project, replace the project URL and publishable key in docs/app.js, and publish docs on GitHub Pages. Keep the price array in backend.sql aligned with docs/menu.json and rerun the migration after menu changes.

## Credits

The storefront and backend adapt menu data and images from Quang Hoang’s restaurant-ordering-system project. See LICENSE for the original MIT notice.
