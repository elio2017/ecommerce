// Helper: Debounce function to prevent layout thrashing and expensive re-rendering
function debounce(func, delay = 300) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}

// Helper: Safe localStorage operations
function safeGetLocalStorage(key, defaultValue) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
        console.warn(`Unable to read ${key} from localStorage:`, e);
        return defaultValue;
    }
}

function safeSetLocalStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.warn(`Unable to save ${key} to localStorage:`, e);
    }
}

function safeRemoveLocalStorage(key) {
    try {
        localStorage.removeItem(key);
    } catch (e) {
        console.warn(`Unable to remove ${key} from localStorage:`, e);
    }
}

// Fallback Image placeholder SVG (data URL)
const placeholderImage = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='100%' height='100%' fill='%23f1f5f9'/><text x='50%' y='50%' fill='%2394a3b8' font-family='sans-serif' font-size='18' text-anchor='middle' dy='.3em'>Image Unavailable</text></svg>";

// Mock Product Data
const products = [
    {
        id: 1,
        title: "Wireless Noise-Cancelling Headphones",
        price: 189.99,
        category: "electronics",
        rating: 4.8,
        reviews: 124,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60",
        description: "Experience premium sound with our industry-leading active noise-cancelling headphones. Featuring up to 30 hours of battery life, built-in voice assistants, and ergonomic cushioned earcups for all-day comfort."
    },
    {
        id: 2,
        title: "Smart Workout Watch V2",
        price: 249.99,
        category: "electronics",
        rating: 4.6,
        reviews: 89,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60",
        description: "Track your fitness, monitoring heart rate, sleep quality, and steps daily. Built-in GPS makes tracking outdoor runs simple and exact. Lightweight, water-resistant, and syncs seamlessly with all major smartphones."
    },
    {
        id: 3,
        title: "Classic Leather Backpack",
        price: 85.00,
        category: "fashion",
        rating: 4.7,
        reviews: 215,
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=60",
        description: "Crafted from high-grade water-resistant full-grain leather. Built with a padded 15-inch laptop compartment, robust zippers, and hidden theft-prevention pockets. Perfect for modern professionals and travelers."
    },
    {
        id: 4,
        title: "Minimalist Ergonomic Desk Chair",
        price: 320.00,
        category: "home",
        rating: 4.5,
        reviews: 56,
        image: "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=500&auto=format&fit=crop&q=60",
        description: "Modern, adjustable, high-back mesh chair designed for optimal posture. Offers adjustable lumbar support, 3D armrests, and dynamic reclining tension. Redefine your home office work comfort."
    },
    {
        id: 5,
        title: "Self-Watering Ceramic Planter",
        price: 34.50,
        category: "home",
        rating: 4.3,
        reviews: 73,
        image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500&auto=format&fit=crop&q=60",
        description: "Elegant ceramic pot featuring a clever reservoir system that keeps your favorite houseplants perfectly watered for up to 2 weeks. Eliminates guesswork and preserves root health."
    },
    {
        id: 6,
        title: "Vintage Denim Jacket",
        price: 68.00,
        category: "fashion",
        rating: 4.4,
        reviews: 142,
        image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&auto=format&fit=crop&q=60",
        description: "Timeless denim styling made of durable 100% organic cotton. Medium wash, robust metal buttons, and adjustable waist tabs. A versatile layer that only gets better with age."
    },
    {
        id: 7,
        title: "Ultrathin Mechanical Keyboard",
        price: 119.99,
        category: "electronics",
        rating: 4.9,
        reviews: 94,
        image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60",
        description: "Low-profile design with responsive, tactile blue switches. Dynamic RGB backlighting with adjustable patterns, multi-device Bluetooth pairing, and a sturdy aluminum body."
    },
    {
        id: 8,
        title: "Atomic Habits (Hardcover)",
        price: 16.20,
        category: "books",
        rating: 4.9,
        reviews: 1850,
        image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=60",
        description: "An extremely practical guide by James Clear. Learn how to design atomic-level good habits and eliminate self-defeating behaviors. Packed with science-backed principles and real-world wisdom."
    }
];

// Pre-process search string on product objects to optimize runtime live filtering performance
products.forEach(product => {
    product._searchStr = `${product.title} ${product.category} ${product.description}`.toLowerCase();
});

// O(1) Constant time product Map lookup optimization
const productMap = new Map(products.map(p => [p.id, p]));

// Memoization cache for rendered star HTML
const starsCache = new Map();

// App State Management
let state = {
    cart: safeGetLocalStorage("swiftshop_cart", []),
    currentCategory: "all",
    searchQuery: "",
    sortBy: "default"
};

// Accessibility: Track active element for focus restoration
let lastFocusedElement = null;

// DOM Elements
const productGrid = document.getElementById("product-grid");
const noProductsMessage = document.getElementById("no-products-message");
const cartDrawer = document.getElementById("cart-drawer");
const cartBackdrop = document.getElementById("cart-backdrop");
const cartToggleBtn = document.getElementById("cart-toggle-btn");
const closeCartBtn = document.getElementById("close-cart-btn");
const cartCount = document.getElementById("cart-count");
const cartItemsContainer = document.getElementById("cart-items-container");
const cartSubtotal = document.getElementById("cart-subtotal");
const cartTotalPrice = document.getElementById("cart-total-price");
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const sortSelect = document.getElementById("sort-select");
const categoryButtons = document.querySelectorAll(".category-btn");
const productModal = document.getElementById("product-modal");
const closeModalBtn = document.getElementById("close-modal-btn");
const modalProductLayout = document.getElementById("modal-product-layout");
const checkoutDrawerBtn = document.getElementById("checkout-drawer-btn");
const checkoutModal = document.getElementById("checkout-modal");
const closeCheckoutBtn = document.getElementById("close-checkout-btn");
const checkoutForm = document.getElementById("checkout-form");
const checkoutSummaryItems = document.getElementById("checkout-summary-items");
const checkoutFinalPrice = document.getElementById("checkout-final-price");
const successModal = document.getElementById("success-modal");
const successCloseBtn = document.getElementById("success-close-btn");
const successOrderId = document.getElementById("success-order-id");
const successRecipientName = document.getElementById("success-recipient-name");
const logoBtn = document.getElementById("logo-btn");
const heroShopNow = document.getElementById("hero-shop-now");

// Initialize application
document.addEventListener("DOMContentLoaded", () => {
    renderProducts();
    updateCartUI();
    setupEventListeners();
    setupValidationListeners();
});

// Setup All Event Listeners
function setupEventListeners() {
    // Logo and Hero Shop Now
    logoBtn.addEventListener("click", () => {
        state.currentCategory = "all";
        state.searchQuery = "";
        state.sortBy = "default";
        searchInput.value = "";
        sortSelect.value = "default";
        categoryButtons.forEach(btn => {
            if (btn.getAttribute("data-category") === "all") {
                btn.classList.add("active");
                btn.setAttribute("aria-selected", "true");
            } else {
                btn.classList.remove("active");
                btn.setAttribute("aria-selected", "false");
            }
        });
        renderProducts();
    });

    if (heroShopNow) {
        heroShopNow.addEventListener("click", () => {
            const mainSection = document.querySelector(".main-container");
            mainSection.scrollIntoView({ behavior: "smooth" });
        });
    }

    // Category Filtering
    categoryButtons.forEach(button => {
        button.addEventListener("click", (e) => {
            categoryButtons.forEach(b => {
                b.classList.remove("active");
                b.setAttribute("aria-selected", "false");
            });
            const target = e.currentTarget;
            target.classList.add("active");
            target.setAttribute("aria-selected", "true");
            state.currentCategory = target.getAttribute("data-category");
            renderProducts();
        });
    });

    // Search input and button with debounce to optimize rendering performance
    searchInput.addEventListener("input", debounce((e) => {
        state.searchQuery = e.target.value.toLowerCase().trim();
        renderProducts();
    }, 300));

    searchBtn.addEventListener("click", () => {
        state.searchQuery = searchInput.value.toLowerCase().trim();
        renderProducts();
    });

    // Sorting selector
    sortSelect.addEventListener("change", (e) => {
        state.sortBy = e.target.value;
        renderProducts();
    });

    // Toggle Cart Drawer
    cartToggleBtn.addEventListener("click", openCart);
    closeCartBtn.addEventListener("click", closeCart);
    cartBackdrop.addEventListener("click", closeCart);

    // Product Detail modal close
    closeModalBtn.addEventListener("click", closeProductDetail);
    productModal.addEventListener("click", (e) => {
        if (e.target === productModal) {
            closeProductDetail();
        }
    });

    // Checkout modal actions
    closeCheckoutBtn.addEventListener("click", closeCheckout);
    checkoutModal.addEventListener("click", (e) => {
        if (e.target === checkoutModal) {
            closeCheckout();
        }
    });

    checkoutDrawerBtn.addEventListener("click", () => {
        if (state.cart.length === 0) {
            alert("Your cart is empty. Add some products before checking out.");
            return;
        }
        closeCart();
        openCheckout();
    });

    // Form input formatting helpers
    const cardNumberInput = document.getElementById("card-number");
    const cardExpiryInput = document.getElementById("card-expiry");

    if (cardNumberInput) {
        cardNumberInput.addEventListener("input", (e) => {
            let val = e.target.value.replace(/\D/g, "");
            val = val.substring(0, 16);
            val = val.match(/.{1,4}/g)?.join(" ") || val;
            e.target.value = val;
        });
    }

    if (cardExpiryInput) {
        cardExpiryInput.addEventListener("input", (e) => {
            let val = e.target.value.replace(/\D/g, "");
            val = val.substring(0, 4);
            if (val.length >= 3) {
                val = val.substring(0, 2) + "/" + val.substring(2);
            }
            e.target.value = val;
        });
    }

    // Checkout Form Submission
    checkoutForm.addEventListener("submit", handleCheckoutSubmit);

    // Success confirmation actions
    successCloseBtn.addEventListener("click", closeSuccessModal);
    successModal.addEventListener("click", (e) => {
        if (e.target === successModal) {
            closeSuccessModal();
        }
    });

    // Global Keydown Keyboard Handler (ESC key to dismiss overlays & Tab Focus Trap)
    document.addEventListener("keydown", (e) => {
        const activeOverlay = getActiveOverlay();

        if (e.key === "Escape" && activeOverlay) {
            if (successModal.classList.contains("active")) {
                closeSuccessModal();
            } else if (checkoutModal.classList.contains("active")) {
                closeCheckout();
            } else if (productModal.classList.contains("active")) {
                closeProductDetail();
            } else if (cartDrawer.classList.contains("open")) {
                closeCart();
            }
        } else if (e.key === "Tab" && activeOverlay) {
            trapFocus(e, activeOverlay);
        }
    });

    // Event Delegation for Product Grid (Viewing Detail, Adding to Cart)
    if (productGrid) {
        productGrid.addEventListener("click", (e) => {
            const viewDetailTarget = e.target.closest(".product-image-container, .product-title");
            if (viewDetailTarget) {
                const card = viewDetailTarget.closest(".product-card");
                if (card) {
                    const productId = parseInt(card.getAttribute("data-id"), 10);
                    if (productId) {
                        openProductDetail(productId);
                    }
                }
                return;
            }

            const addToCartBtn = e.target.closest(".btn-add-to-cart");
            if (addToCartBtn) {
                const card = addToCartBtn.closest(".product-card");
                if (card) {
                    const productId = parseInt(card.getAttribute("data-id"), 10);
                    if (productId) {
                        addToCart(productId);
                    }
                }
                return;
            }
        });
    }

    // Event Delegation for Cart Items (Quantity Changes, Removal)
    if (cartItemsContainer) {
        cartItemsContainer.addEventListener("click", (e) => {
            const cartItem = e.target.closest(".cart-item");
            if (!cartItem) return;

            const itemIdAttr = cartItem.getAttribute("data-item-id");
            if (!itemIdAttr) return;
            const itemId = parseInt(itemIdAttr, 10);

            const decBtn = e.target.closest(".qty-btn-minus");
            if (decBtn) {
                changeQuantity(itemId, -1);
                return;
            }

            const incBtn = e.target.closest(".qty-btn-plus");
            if (incBtn) {
                changeQuantity(itemId, 1);
                return;
            }

            const removeBtn = e.target.closest(".remove-item-btn");
            if (removeBtn) {
                removeFromCart(itemId);
                return;
            }
        });
    }

    // Event Delegation for Product Detail Modal Content
    if (modalProductLayout) {
        modalProductLayout.addEventListener("click", (e) => {
            const addToCartBtn = e.target.closest(".btn-add-modal");
            if (addToCartBtn) {
                const productId = parseInt(addToCartBtn.getAttribute("data-product-id"), 10);
                if (productId) {
                    addToCartAndCloseDetail(productId);
                }
            }
        });
    }
}

// Focus Trapping Helper for Accessible Modals & Drawers
function getActiveOverlay() {
    if (successModal.classList.contains("active")) return successModal;
    if (checkoutModal.classList.contains("active")) return checkoutModal;
    if (productModal.classList.contains("active")) return productModal;
    if (cartDrawer.classList.contains("open")) return cartDrawer;
    return null;
}

function trapFocus(e, overlay) {
    const focusableElements = overlay.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (e.shiftKey) {
        if (document.activeElement === firstElement) {
            lastElement.focus();
            e.preventDefault();
        }
    } else {
        if (document.activeElement === lastElement) {
            firstElement.focus();
            e.preventDefault();
        }
    }
}

// Render Products Grid with Category Filter, Search and Sorting
function renderProducts() {
    const query = state.searchQuery.trim().toLowerCase();
    let filtered = products.filter(product => {
        const matchesCategory = state.currentCategory === "all" || product.category === state.currentCategory;
        const matchesSearch = !query || product._searchStr.includes(query);
        return matchesCategory && matchesSearch;
    });

    // Apply Sorting
    if (state.sortBy === "price-asc") {
        filtered.sort((a, b) => a.price - b.price);
    } else if (state.sortBy === "price-desc") {
        filtered.sort((a, b) => b.price - a.price);
    }

    // Render HTML
    if (filtered.length === 0) {
        productGrid.innerHTML = "";
        noProductsMessage.style.display = "block";
    } else {
        noProductsMessage.style.display = "none";
        productGrid.innerHTML = filtered.map((product, index) => {
            // Above the fold LCP optimization: First 3 product cards use eager loading and high priority
            const loadingAttr = index < 3 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
            return `
            <div class="product-card" data-id="${product.id}">
                <div class="product-image-container" tabindex="0" role="button" aria-label="View details for ${escapeHtml(product.title)}">
                    <span class="product-category-tag">${escapeHtml(product.category)}</span>
                    <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}" width="500" height="500" decoding="async" ${loadingAttr} onerror="this.src='${placeholderImage}'">
                </div>
                <div class="product-info">
                    <h3 class="product-title" tabindex="0" role="button" aria-label="${escapeHtml(product.title)}">${escapeHtml(product.title)}</h3>
                    <div class="product-rating" aria-label="Rated ${product.rating} out of 5 stars from ${product.reviews} reviews">
                        <span class="stars">${renderStars(product.rating)}</span>
                        <span class="rating-count">(${product.reviews})</span>
                    </div>
                    <div class="product-price-row">
                        <span class="product-price">$${product.price.toFixed(2)}</span>
                        <button class="btn btn-primary btn-add-to-cart" aria-label="Add ${escapeHtml(product.title)} to cart">
                            <i class="fa-solid fa-cart-plus" aria-hidden="true"></i> Add to Cart
                        </button>
                    </div>
                </div>
            </div>
            `;
        }).join("");
    }
}

// Escape HTML utility to prevent XSS
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Render Rating Star Icons dynamically with memoization
function renderStars(rating) {
    if (starsCache.has(rating)) {
        return starsCache.get(rating);
    }

    let starsHtml = "";
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStar;

    for (let i = 0; i < fullStars; i++) {
        starsHtml += '<i class="fa-solid fa-star" aria-hidden="true"></i>';
    }
    if (halfStar) {
        starsHtml += '<i class="fa-solid fa-star-half-stroke" aria-hidden="true"></i>';
    }
    for (let i = 0; i < emptyStars; i++) {
        starsHtml += '<i class="fa-regular fa-star" aria-hidden="true"></i>';
    }

    starsCache.set(rating, starsHtml);
    return starsHtml;
}

// Helper to update body scroll lock and accessibility state based on overlays
function updateBodyScroll() {
    const activeOverlay = getActiveOverlay();
    if (activeOverlay) {
        document.body.classList.add("no-scroll");
    } else {
        document.body.classList.remove("no-scroll");
        if (lastFocusedElement) {
            lastFocusedElement.focus();
            lastFocusedElement = null;
        }
    }
}

// Cart Management Functions
function openCart() {
    lastFocusedElement = document.activeElement;
    cartDrawer.classList.add("open");
    cartDrawer.setAttribute("aria-hidden", "false");
    cartToggleBtn.setAttribute("aria-expanded", "true");
    cartBackdrop.classList.add("active");
    updateBodyScroll();
    closeCartBtn.focus();
}

function closeCart() {
    cartDrawer.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartToggleBtn.setAttribute("aria-expanded", "false");
    cartBackdrop.classList.remove("active");
    updateBodyScroll();
}

function updateCartUI() {
    let totalItems = 0;
    let subtotal = 0;

    for (let i = 0; i < state.cart.length; i++) {
        const item = state.cart[i];
        totalItems += item.quantity;
        subtotal += item.price * item.quantity;
    }

    cartCount.textContent = totalItems;

    if (state.cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div style="text-align: center; color: var(--text-light); padding: 3rem 0;">
                <i class="fa-solid fa-shopping-basket" style="font-size: 3rem; margin-bottom: 1rem;" aria-hidden="true"></i>
                <p>Your shopping cart is currently empty.</p>
            </div>
        `;
        cartSubtotal.textContent = "$0.00";
        cartTotalPrice.textContent = "$0.00";
    } else {
        cartItemsContainer.innerHTML = state.cart.map(item => `
            <div class="cart-item" data-item-id="${item.id}">
                <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" width="80" height="80" decoding="async" class="cart-item-image" onerror="this.src='${placeholderImage}'">
                <div class="cart-item-details">
                    <h4 class="cart-item-title">${escapeHtml(item.title)}</h4>
                    <span class="cart-item-price">$${item.price.toFixed(2)}</span>
                    <div class="cart-item-actions">
                        <div class="qty-selector" role="group" aria-label="Quantity for ${escapeHtml(item.title)}">
                            <button class="qty-btn qty-btn-minus" aria-label="Decrease quantity of ${escapeHtml(item.title)}"><i class="fa-solid fa-minus" aria-hidden="true"></i></button>
                            <input type="text" class="qty-input" value="${item.quantity}" readonly aria-label="Quantity">
                            <button class="qty-btn qty-btn-plus" aria-label="Increase quantity of ${escapeHtml(item.title)}"><i class="fa-solid fa-plus" aria-hidden="true"></i></button>
                        </div>
                        <button class="remove-item-btn" aria-label="Remove ${escapeHtml(item.title)} from cart">
                            <i class="fa-solid fa-trash-can" aria-hidden="true"></i> Remove
                        </button>
                    </div>
                </div>
            </div>
        `).join("");

        const formattedPrice = `$${subtotal.toFixed(2)}`;
        cartSubtotal.textContent = formattedPrice;
        cartTotalPrice.textContent = formattedPrice;
    }
}

function addToCart(productId) {
    const product = productMap.get(productId);
    if (!product) return;

    const existingItem = state.cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        state.cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    safeSetLocalStorage("swiftshop_cart", state.cart);
    updateCartUI();
    openCart();
}

function removeFromCart(productId) {
    state.cart = state.cart.filter(item => item.id !== productId);
    safeSetLocalStorage("swiftshop_cart", state.cart);
    updateCartUI();
}

function changeQuantity(productId, amount) {
    const item = state.cart.find(i => i.id === productId);
    if (!item) return;

    item.quantity += amount;
    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        safeSetLocalStorage("swiftshop_cart", state.cart);
        updateCartUI();
    }
}

// Open Product Detail Modal
function openProductDetail(productId) {
    const product = productMap.get(productId);
    if (!product) return;

    lastFocusedElement = document.activeElement;
    modalProductLayout.innerHTML = `
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}" width="500" height="500" decoding="async" class="modal-product-image" onerror="this.src='${placeholderImage}'">
        <div class="modal-product-info">
            <span class="modal-product-category">${escapeHtml(product.category)}</span>
            <h2 class="modal-product-title">${escapeHtml(product.title)}</h2>
            <div class="modal-product-rating" aria-label="Rated ${product.rating} out of 5 stars from ${product.reviews} reviews">
                <span class="stars">${renderStars(product.rating)}</span>
                <span class="review-count">(${product.reviews} reviews)</span>
            </div>
            <div class="modal-product-price">$${product.price.toFixed(2)}</div>
            <p class="modal-product-desc">${escapeHtml(product.description)}</p>
            <button class="btn btn-primary btn-block btn-add-modal" data-product-id="${product.id}" aria-label="Add ${escapeHtml(product.title)} to shopping cart">
                <i class="fa-solid fa-cart-plus" aria-hidden="true"></i> Add To Shopping Cart
            </button>
        </div>
    `;
    productModal.classList.add("active");
    productModal.setAttribute("aria-hidden", "false");
    updateBodyScroll();
    closeModalBtn.focus();
}

function closeProductDetail() {
    productModal.classList.remove("active");
    productModal.setAttribute("aria-hidden", "true");
    updateBodyScroll();
}

function addToCartAndCloseDetail(productId) {
    addToCart(productId);
    closeProductDetail();
}

// Checkout and Order Confirmation Functions
function openCheckout() {
    if (state.cart.length === 0) return;

    lastFocusedElement = document.activeElement;
    checkoutSummaryItems.innerHTML = state.cart.map(item => `
        <div class="checkout-summary-item">
            <span>${escapeHtml(item.title)} (x${item.quantity})</span>
            <span>$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join("");

    const total = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    checkoutFinalPrice.textContent = `$${total.toFixed(2)}`;

    checkoutModal.classList.add("active");
    checkoutModal.setAttribute("aria-hidden", "false");
    updateBodyScroll();

    const firstInput = document.getElementById("checkout-name");
    if (firstInput) firstInput.focus();
}

function closeCheckout() {
    checkoutModal.classList.remove("active");
    checkoutModal.setAttribute("aria-hidden", "true");
    updateBodyScroll();
}

function openSuccessModal() {
    lastFocusedElement = document.activeElement;
    successModal.classList.add("active");
    successModal.setAttribute("aria-hidden", "false");
    updateBodyScroll();
    successCloseBtn.focus();
}

function closeSuccessModal() {
    successModal.classList.remove("active");
    successModal.setAttribute("aria-hidden", "true");
    updateBodyScroll();
}

// Interactive Real-Time Form Validation Helper
function setupValidationListeners() {
    const fields = [
        { id: "checkout-name", validate: val => val.trim().length >= 2, message: "Please enter your full name (at least 2 characters)." },
        { id: "checkout-email", validate: val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()), message: "Please enter a valid email address." },
        { id: "checkout-phone", validate: val => val.replace(/\D/g, "").length >= 10, message: "Please enter a valid phone number." },
        { id: "checkout-address", validate: val => val.trim().length >= 5, message: "Please enter your full street address." },
        { id: "checkout-city", validate: val => val.trim().length >= 2, message: "Please enter a city name." },
        { id: "checkout-zip", validate: val => /^\d{5}(-\d{4})?$/.test(val.trim()), message: "Please enter a valid 5-digit ZIP code." },
        { id: "card-number", validate: val => val.replace(/\s/g, "").length === 16, message: "Please enter a valid 16-digit card number." },
        { id: "card-expiry", validate: val => /^(0[1-9]|1[0-2])\/\d{2}$/.test(val.trim()), message: "Please enter expiry in MM/YY format." },
        { id: "card-cvv", validate: val => /^\d{3,4}$/.test(val.trim()), message: "Please enter a valid 3 or 4 digit CVV." }
    ];

    fields.forEach(fieldInfo => {
        const input = document.getElementById(fieldInfo.id);
        if (!input) return;

        const validateField = () => {
            const isValid = fieldInfo.validate(input.value);
            let errorEl = input.parentElement.querySelector(".field-error");

            if (!isValid && input.value.trim().length > 0) {
                input.classList.add("invalid");
                input.classList.remove("valid");
                input.setAttribute("aria-invalid", "true");
                if (!errorEl) {
                    errorEl = document.createElement("span");
                    errorEl.className = "field-error";
                    errorEl.style.color = "var(--danger-color)";
                    errorEl.style.fontSize = "0.75rem";
                    errorEl.style.marginTop = "0.25rem";
                    input.parentElement.appendChild(errorEl);
                }
                errorEl.textContent = fieldInfo.message;
            } else if (isValid) {
                input.classList.remove("invalid");
                input.classList.add("valid");
                input.setAttribute("aria-invalid", "false");
                if (errorEl) errorEl.remove();
            } else {
                input.classList.remove("invalid", "valid");
                input.removeAttribute("aria-invalid");
                if (errorEl) errorEl.remove();
            }
            return isValid;
        };

        input.addEventListener("blur", validateField);
        input.addEventListener("input", debounce(validateField, 400));
    });
}

function handleCheckoutSubmit(e) {
    e.preventDefault();

    const fields = [
        { id: "checkout-name", validate: val => val.trim().length >= 2, message: "Please enter your full name (at least 2 characters)." },
        { id: "checkout-email", validate: val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()), message: "Please enter a valid email address." },
        { id: "checkout-phone", validate: val => val.replace(/\D/g, "").length >= 10, message: "Please enter a valid phone number." },
        { id: "checkout-address", validate: val => val.trim().length >= 5, message: "Please enter your full street address." },
        { id: "checkout-city", validate: val => val.trim().length >= 2, message: "Please enter a city name." },
        { id: "checkout-zip", validate: val => /^\d{5}(-\d{4})?$/.test(val.trim()), message: "Please enter a valid 5-digit ZIP code." },
        { id: "card-number", validate: val => val.replace(/\s/g, "").length === 16, message: "Please enter a valid 16-digit card number." },
        { id: "card-expiry", validate: val => /^(0[1-9]|1[0-2])\/\d{2}$/.test(val.trim()), message: "Please enter expiry in MM/YY format." },
        { id: "card-cvv", validate: val => /^\d{3,4}$/.test(val.trim()), message: "Please enter a valid 3 or 4 digit CVV." }
    ];

    let firstInvalidInput = null;
    let isFormValid = true;

    fields.forEach(fieldInfo => {
        const input = document.getElementById(fieldInfo.id);
        if (!input) return;

        const isValid = fieldInfo.validate(input.value);
        let errorEl = input.parentElement.querySelector(".field-error");

        if (!isValid) {
            isFormValid = false;
            input.classList.add("invalid");
            input.classList.remove("valid");
            input.setAttribute("aria-invalid", "true");
            if (!errorEl) {
                errorEl = document.createElement("span");
                errorEl.className = "field-error";
                errorEl.style.color = "var(--danger-color)";
                errorEl.style.fontSize = "0.75rem";
                errorEl.style.marginTop = "0.25rem";
                input.parentElement.appendChild(errorEl);
            }
            errorEl.textContent = fieldInfo.message;
            if (!firstInvalidInput) {
                firstInvalidInput = input;
            }
        } else {
            input.classList.remove("invalid");
            input.classList.add("valid");
            input.setAttribute("aria-invalid", "false");
            if (errorEl) errorEl.remove();
        }
    });

    if (!isFormValid) {
        if (firstInvalidInput) {
            firstInvalidInput.focus();
        }
        return;
    }

    const nameInput = document.getElementById("checkout-name").value;
    const orderId = "SWIFT-" + Math.floor(100000 + Math.random() * 900000);

    successOrderId.textContent = `#${orderId}`;
    successRecipientName.textContent = nameInput;

    closeCheckout();
    state.cart = [];
    safeRemoveLocalStorage("swiftshop_cart");
    updateCartUI();

    setTimeout(() => {
        openSuccessModal();
    }, 400);

    checkoutForm.reset();
    document.querySelectorAll(".field-error").forEach(el => el.remove());
    document.querySelectorAll(".checkout-form input").forEach(input => input.classList.remove("valid", "invalid"));
}
