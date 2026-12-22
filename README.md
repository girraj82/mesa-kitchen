# Mesa | Mexican Kitchen

A restaurant ordering portfolio project by [Giriraj Lodha](https://github.com/girraj82).

Run `node server.mjs` with Node.js 26, then visit http://127.0.0.1:37892. Run `node test.mjs` for isolated API checks. No packages or database setup required.

Search 42 dishes, filter by category, add items, select a table and place a simulated order. The browser stores the bag locally. Node validates quantities and calculates prices. SQLite saves receipts in orders.sqlite. A seven-day guest cookie identifies the last 30 orders for each browser.

This local demo uses USD menu prices and takes no payments. It omits the original admin, account and Android clients. The storefront and server are new. Menu data and images come from Quang Hoang's restaurant-ordering-system project. See LICENSE. Verify image rights before public distribution.

 
[Try the hosted demo](https://girraj82.github.io/mesa-kitchen/). GitHub Pages serves the docs folder. On github.io the last 30 demo receipts stay in local storage in the current browser. Run the Node server locally for the SQLite API.
