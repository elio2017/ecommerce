# SwiftShop ⚡

Welcome to **SwiftShop**, a premium, high-performance, responsive Single-Page E-Commerce Application handcrafted using modern **semantic HTML5**, **custom CSS3 variable-driven stylesheets**, and modular, state-managed **Vanilla ES6+ JavaScript**.

---

## 🌟 Key Features

SwiftShop delivers a seamless, native-app-like user experience with the following features:

### 1. **Dynamic Catalog & Search Engine**
* **Instant Category Filtering:** Effortlessly switch between `All Items`, `Electronics`, `Fashion`, `Home & Living`, and `Books`.
* **Real-time Search:** A live search bar processes query strings instantly across both product names and category descriptions.
* **Smart Sorting:** Sort catalog items in real-time by *Featured*, *Price: Low to High*, or *Price: High to Low*.
* **Empty States:** Clear visual cues and messages if search queries don't match any items.

### 2. **Immersive Product Details Modal**
* Click on any product card to launch a stunning modal layout.
* View high-quality imagery, star ratings, comprehensive product specifications, and rich item descriptions.
* Add items to the shopping cart directly from within the detail modal.

### 3. **Sliding Cart Drawer (Right Side)**
* Smooth sliding animation transitions from the right edge with a backdrop blur/overlay.
* Real-time cart state synchronization across the whole application: updates product badges, totals, shipping options, and item lists.
* Quantity adjustment controls (increase/decrease/delete) directly inside the drawer.
* Automated calculations of Subtotals and Final Totals with dynamic free shipping eligibility cues.

### 4. **Multi-Step Checkout & Form Validation**
* Form-sectioned checkout modal collecting Shipping Information and Payment Details.
* Auto-formatting helpers (e.g., automatically inserting spaces for Credit Cards, automatic slash formatting for Expiry Dates).
* Full client-side security checks: validation pattern matching for Emails, Phone numbers, Credit cards (16 digits), and CVV (3 digits).
* Live Order Summary integrated right inside the checkout screen to double-check pricing and cart content before submission.

### 5. **Order Confirmation Experience**
* Upon checkout submission, an automated order confirmation modal is shown with a unique generated transaction number (e.g., `#SWIFT-123456`).
* Displays recipient summary details and estimated delivery timeframes to finalize a complete checkout user journey.

---

## 🛠️ Architecture & Technologies Used

* **Frontend Structure:** `index.html` - Strictly semantic HTML elements (`<header>`, `<main>`, `<section>`, `<article>`, `<footer>`) enhancing accessibility and SEO friendliness.
* **Styles & Animations:** `styles.css` - Crafted entirely from scratch utilizing **CSS Grid**, **Flexbox**, custom **CSS Variables** (for unified colors, borders, shadows, and spacing), responsive typography, and CSS `@keyframes` transitions for modal fade-ins and cart drawers sliding in.
* **State Management:** `app.js` - Structured with a clean centralized store (state management object), keeping tracking of the cart list, total prices, active category filters, and active sorting modes. Integrated event-delegation principles for superior runtime execution.
* **Icons:** Powered by [FontAwesome v6](https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css).
* **Fonts:** Styled using the elegant *Inter* typeface family.

---

## 🚀 Quick Start / Local Setup

To run SwiftShop on your local machine, you just need a standard static file server.

### Method 1: Python Built-In Server (Recommended)
If you have Python installed, navigate to the repository root directory in your terminal and execute:
```bash
python3 -m http.server 3000
```
Open your browser and navigate to `http://localhost:3000`.

### Method 2: Node.js static server
If you prefer Node/npm:
```bash
npm install -g serve
serve -p 3000 .
```
Navigate to `http://localhost:3000`.

---

## 🧪 Testing & Automated E2E Verification

SwiftShop contains an automated End-to-End visual test suite using **Playwright** located under `/home/jules/verification/verify_cuj.py`.

This test suite simulates complete customer paths:
1. Opens the application storefront.
2. Filters by categories.
3. Opens the detailed Product Modal.
4. Adds items to the cart and updates quantities.
5. Verifies the sliding animations.
6. Proceeds to the checkout form, validates inputs, and submits a successful purchase.
7. Logs screenshot captures of all UI states in `/home/jules/verification/screenshots/`.

To run the automated tests:
```bash
pip install playwright
playwright install
python3 /home/jules/verification/verify_cuj.py
```

---

## 📸 User Interface Screenshots

Below are captures of the user interface during key user actions:

| Core Storefront Grid | Category Selection |
| :---: | :---: |
| ![Storefront Grid](/home/jules/verification/screenshots/home.png) | ![Fashion Category](/home/jules/verification/screenshots/category_fashion.png) |

| Sliding Cart Drawer | Detailed Product Modal |
| :---: | :---: |
| ![Sliding Drawer Cart](/home/jules/verification/screenshots/cart_drawer_open.png) | ![Product Detail Modal](/home/jules/verification/screenshots/product_detail_modal.png) |

| Successful Checkout Modal |
| :---: |
| ![Success Modal](/home/jules/verification/screenshots/verification.png) |

---

Developed with ❤️ by **Jules** - Premium User Experience Engineered.
