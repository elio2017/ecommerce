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

// O(1) Constant time product Map lookup optimization
const productMap = new Map(products.map(p => [p.id, p]));

// Memoization cache for rendered star HTML
const starsCache = new Map();

// App State Management
let state = {
    cart: JSON.parse(localStorage.getItem("swiftshop_cart")) || [],
    currentCategory: "all",
    searchQuery: "",
    sortBy: "default"
};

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
            } else {
                btn.classList.remove("active");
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
            categoryButtons.forEach(b => b.classList.remove("active"));
            e.currentTarget.classList.add("active");
            state.currentCategory = e.currentTarget.getAttribute("data-category");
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

    // Global Keydown Keyboard Handler (e.g., ESC key to dismiss active overlays)
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            if (successModal.classList.contains("active")) {
                closeSuccessModal();
            } else if (checkoutModal.classList.contains("active")) {
                closeCheckout();
            } else if (productModal.classList.contains("active")) {
                closeProductDetail();
            } else if (cartDrawer.classList.contains("open")) {
                closeCart();
            }
        }
    });

    // Event Delegation for Product Grid (Viewing Detail, Adding to Cart)
    if (productGrid) {
        productGrid.addEventListener("click", (e) => {
            // Find if click is within an element that triggers product detail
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

            // Find if click is within the Add to Cart button
            const addToCartBtn = e.target.closest(".btn-primary");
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

            // Extract item ID or target attributes we can inject
            const itemIdAttr = cartItem.getAttribute("data-item-id");
            if (!itemIdAttr) return;
            const itemId = parseInt(itemIdAttr, 10);

            // Check if quantity decrement button was clicked
            const decBtn = e.target.closest(".qty-btn-minus");
            if (decBtn) {
                changeQuantity(itemId, -1);
                return;
            }

            // Check if quantity increment button was clicked
            const incBtn = e.target.closest(".qty-btn-plus");
            if (incBtn) {
                changeQuantity(itemId, 1);
                return;
            }

            // Check if remove button was clicked
            const removeBtn = e.target.closest(".remove-item-btn");
            if (removeBtn) {
                removeFromCart(itemId);
                return;
            }
        });
    }

    // Event Delegation for Product Detail Modal Content (Add to Shopping Cart and close)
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

// Render Products Grid with Category Filter, Search and Sorting
function renderProducts() {
    let filtered = products.filter(product => {
        const matchesCategory = state.currentCategory === "all" || product.category === state.currentCategory;
        const matchesSearch = product.title.toLowerCase().includes(state.searchQuery) ||
                              product.category.toLowerCase().includes(state.searchQuery) ||
                              product.description.toLowerCase().includes(state.searchQuery);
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
        productGrid.innerHTML = filtered.map(product => `
            <div class="product-card" data-id="${product.id}">
                <div class="product-image-container">
                    <span class="product-category-tag">${product.category}</span>
                    <img src="${product.image}" alt="${product.title}" loading="lazy">
                </div>
                <div class="product-info">
                    <h3 class="product-title">${product.title}</h3>
                    <div class="product-rating">
                        <span class="stars">${renderStars(product.rating)}</span>
                        <span class="rating-count">(${product.reviews})</span>
                    </div>
                    <div class="product-price-row">
                        <span class="product-price">$${product.price.toFixed(2)}</span>
                        <button class="btn btn-primary">
                            <i class="fa-solid fa-cart-plus"></i> Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `).join("");
    }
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
        starsHtml += '<i class="fa-solid fa-star"></i>';
    }
    if (halfStar) {
        starsHtml += '<i class="fa-solid fa-star-half-stroke"></i>';
    }
    for (let i = 0; i < emptyStars; i++) {
        starsHtml += '<i class="fa-regular fa-star"></i>';
    }

    starsCache.set(rating, starsHtml);
    return starsHtml;
}

// Helper to update body scroll lock based on overlay state
function updateBodyScroll() {
    const hasActiveOverlay = cartDrawer.classList.contains("open") ||
                             productModal.classList.contains("active") ||
                             checkoutModal.classList.contains("active") ||
                             successModal.classList.contains("active");
    if (hasActiveOverlay) {
        document.body.classList.add("no-scroll");
    } else {
        document.body.classList.remove("no-scroll");
    }
}

// Cart Management Functions
function openCart() {
    cartDrawer.classList.add("open");
    cartBackdrop.classList.add("active");
    updateBodyScroll();
}

function closeCart() {
    cartDrawer.classList.remove("open");
    cartBackdrop.classList.remove("active");
    updateBodyScroll();
}

function updateCartUI() {
    // Set Badge Count
    const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    // Render items
    if (state.cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div style="text-align: center; color: var(--text-light); padding: 3rem 0;">
                <i class="fa-solid fa-shopping-basket" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                <p>Your shopping cart is currently empty.</p>
            </div>
        `;
        cartSubtotal.textContent = "$0.00";
        cartTotalPrice.textContent = "$0.00";
    } else {
        cartItemsContainer.innerHTML = state.cart.map(item => `
            <div class="cart-item" data-item-id="${item.id}">
                <img src="${item.image}" alt="${item.title}" class="cart-item-image">
                <div class="cart-item-details">
                    <h4 class="cart-item-title">${item.title}</h4>
                    <span class="cart-item-price">$${item.price.toFixed(2)}</span>
                    <div class="cart-item-actions">
                        <div class="qty-selector">
                            <button class="qty-btn qty-btn-minus"><i class="fa-solid fa-minus"></i></button>
                            <input type="text" class="qty-input" value="${item.quantity}" readonly>
                            <button class="qty-btn qty-btn-plus"><i class="fa-solid fa-plus"></i></button>
                        </div>
                        <button class="remove-item-btn">
                            <i class="fa-solid fa-trash-can"></i> Remove
                        </button>
                    </div>
                </div>
            </div>
        `).join("");

        // Calculate Totals
        const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
        cartTotalPrice.textContent = `$${subtotal.toFixed(2)}`;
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

    localStorage.setItem("swiftshop_cart", JSON.stringify(state.cart));
    updateCartUI();
    openCart();
}

function removeFromCart(productId) {
    state.cart = state.cart.filter(item => item.id !== productId);
    localStorage.setItem("swiftshop_cart", JSON.stringify(state.cart));
    updateCartUI();
}

function changeQuantity(productId, amount) {
    const item = state.cart.find(i => i.id === productId);
    if (!item) return;

    item.quantity += amount;
    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        localStorage.setItem("swiftshop_cart", JSON.stringify(state.cart));
        updateCartUI();
    }
}

// Open Product Detail Modal
function openProductDetail(productId) {
    const product = productMap.get(productId);
    if (!product) return;

    modalProductLayout.innerHTML = `
        <img src="${product.image}" alt="${product.title}" class="modal-product-image">
        <div class="modal-product-info">
            <span class="modal-product-category">${product.category}</span>
            <h2 class="modal-product-title">${product.title}</h2>
            <div class="modal-product-rating">
                <span class="stars">${renderStars(product.rating)}</span>
                <span class="review-count">(${product.reviews} reviews)</span>
            </div>
            <div class="modal-product-price">$${product.price.toFixed(2)}</div>
            <p class="modal-product-desc">${product.description}</p>
            <button class="btn btn-primary btn-block btn-add-modal" data-product-id="${product.id}">
                <i class="fa-solid fa-cart-plus"></i> Add To Shopping Cart
            </button>
        </div>
    `;
    productModal.classList.add("active");
    updateBodyScroll();
}

function closeProductDetail() {
    productModal.classList.remove("active");
    updateBodyScroll();
}

function addToCartAndCloseDetail(productId) {
    addToCart(productId);
    closeProductDetail();
}

// Checkout and Order Confirmation Functions
function openCheckout() {
    if (state.cart.length === 0) return;

    // Render checkout order summary
    checkoutSummaryItems.innerHTML = state.cart.map(item => `
        <div class="checkout-summary-item">
            <span>${item.title} (x${item.quantity})</span>
            <span>$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join("");

    const total = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    checkoutFinalPrice.textContent = `$${total.toFixed(2)}`;

    checkoutModal.classList.add("active");
    updateBodyScroll();
}

function closeCheckout() {
    checkoutModal.classList.remove("active");
    updateBodyScroll();
}

function openSuccessModal() {
    successModal.classList.add("active");
    updateBodyScroll();
}

function closeSuccessModal() {
    successModal.classList.remove("active");
    updateBodyScroll();
}

function handleCheckoutSubmit(e) {
    e.preventDefault();

    // Collect checkout details
    const nameInput = document.getElementById("checkout-name").value;

    // Simulate simple order placement
    const orderId = "SWIFT-" + Math.floor(100000 + Math.random() * 900000);

    // Set confirmation details
    successOrderId.textContent = `#${orderId}`;
    successRecipientName.textContent = nameInput;

    // Close checkout and clear cart
    closeCheckout();
    state.cart = [];
    localStorage.removeItem("swiftshop_cart");
    updateCartUI();

    // Open Success confirmation modal
    setTimeout(() => {
        openSuccessModal();
    }, 400);

    // Reset Form
    checkoutForm.reset();
}
