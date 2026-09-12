/* ─────────────────────────────────────────────
   GAURANGA ORGANIC FARM - FULL-STACK CLIENT LOGIC
   Direct API Integration: REST endpoints, Cart, Auth & Orders
────────────────────────────────────────────── */

let products = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = null;

document.addEventListener("DOMContentLoaded", () => {
    initUserSession();
    updateCartUI();
    fetchProducts();
    setupFilters();
    setupSearch();
    loadLiveReviews();
    setupContactForm();
    setupQuickTracking();
    setupBannerCarousel();
});

/* ──────────────── USER SESSION ──────────────── */
function initUserSession() {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    const userContainer = document.getElementById('user-session-wrapper');
    
    if (!userContainer) return;

    if (token && userStr) {
        try {
            currentUser = JSON.parse(userStr);
            userContainer.innerHTML = `
                <div class="user-menu-container">
                    <button class="user-btn-badge" onclick="toggleUserDropdown(event)">
                        <i class="fas ${currentUser.role === 'admin' ? 'fa-shield-halved' : 'fa-user-check'}"></i>
                        <span>${currentUser.name.split(' ')[0]}</span>
                        <i class="fas fa-chevron-down" style="font-size: 0.7rem;"></i>
                    </button>
                    <div class="user-dropdown" id="user-dropdown-menu">
                        <div style="padding: 0.6rem 1.2rem; font-size: 0.8rem; color: #64748b; border-bottom: 1px solid #e2e8f0;">
                            Signed in as <b>${currentUser.name}</b><br>
                            <span style="color: var(--primary); text-transform: uppercase; font-size: 0.75rem; font-weight: 700;">${currentUser.role}</span>
                        </div>
                        ${currentUser.role === 'admin' ? `
                            <a href="admin.html"><i class="fas fa-gauge-high"></i> Admin Dashboard</a>
                        ` : ''}
                        <a href="track.html"><i class="fas fa-truck-fast"></i> Track My Orders</a>
                        <div class="user-dropdown-divider"></div>
                        <button onclick="handleLogout()"><i class="fas fa-sign-out-alt"></i> Sign Out</button>
                    </div>
                </div>
            `;
        } catch (e) {
            currentUser = null;
        }
    } else {
        userContainer.innerHTML = `
            <a href="login.html" class="user-btn-badge" style="text-decoration: none;">
                <i class="fas fa-user"></i> <span>Sign In</span>
            </a>
        `;
    }
}

window.toggleUserDropdown = function(e) {
    e.stopPropagation();
    const dropdown = document.getElementById('user-dropdown-menu');
    if (dropdown) dropdown.classList.toggle('show');
};

document.addEventListener('click', () => {
    const dropdown = document.getElementById('user-dropdown-menu');
    if (dropdown) dropdown.classList.remove('show');
});

window.handleLogout = function() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.reload();
};

/* ──────────────── PRODUCTS REST API ──────────────── */
async function fetchProducts() {
    const container = document.getElementById("products-container");
    if (container) {
        container.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-light);">
                <i class="fas fa-circle-notch fa-spin" style="font-size: 2rem; color: var(--primary); margin-bottom: 1rem;"></i>
                <p>Harvesting fresh farm catalog...</p>
            </div>
        `;
    }

    try {
        const res = await fetch('/api/products');
        const data = await res.json();

        if (data.success && Array.isArray(data.products)) {
            products = data.products;
        } else {
            console.warn("Using fallback local dataset");
            products = getFallbackProducts();
        }
    } catch (err) {
        console.error("Fetch products error:", err);
        products = getFallbackProducts();
    }

    renderProducts('all');
}

function getFallbackProducts() {
    return [
        { id: 1, title: "Fresh Desi Tomatoes", category: "vegetables", price: 60, unit: "/ kg", image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=1200&auto=format&fit=crop&q=100" },
        { id: 2, title: "Pure A2 Gir Cow Milk", category: "dairy", price: 90, unit: "/ liter", image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=1200&auto=format&fit=crop&q=100" },
        { id: 5, title: "A2 Cultured Ghee", category: "dairy", price: 1800, unit: "/ kg", image: "images/ghee.jpg" },
        { id: 15, title: "Organic Green Peas", category: "vegetables", price: 90, unit: "/ kg", image: "images/organic_green_peas.png" }
    ];
}

/* ──────────────── CART MANAGEMENT ──────────────── */
function updateCartUI() {
    const totalCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    const cartCountElement = document.querySelector(".cart-count");
    if (cartCountElement) {
        cartCountElement.innerText = totalCount;
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    localStorage.setItem('cartCount', totalCount);
}

window.addToCart = function (productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            unit: product.unit,
            quantity: 1
        });
    }

    updateCartUI();
    refreshCurrentView();

    // Pulse animation
    const cartIcon = document.querySelector(".cart-icon i");
    if (cartIcon) {
        cartIcon.style.transform = "scale(1.3)";
        cartIcon.style.color = "var(--accent)";
        setTimeout(() => {
            cartIcon.style.transform = "scale(1)";
            cartIcon.style.color = "var(--text-main)";
        }, 300);
    }
};

window.reduceQuantity = function (productId) {
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity--;
        if (existingItem.quantity <= 0) {
            cart = cart.filter(item => item.id !== productId);
        }
        updateCartUI();
        refreshCurrentView();
    }
};

window.buyNow = function (productId) {
    const product = products.find(p => p.id === productId);
    if (product) {
        const existingItem = cart.find(item => item.id === productId);
        if (!existingItem) {
            cart.push({
                id: product.id,
                title: product.title,
                price: product.price,
                image: product.image,
                unit: product.unit,
                quantity: 1
            });
        }
        updateCartUI();
        window.location.href = "checkout.html";
    }
};

function refreshCurrentView() {
    const activeFilterBtn = document.querySelector('.filter-btn.active');
    const filter = activeFilterBtn ? activeFilterBtn.getAttribute('data-filter') : 'all';
    const searchInput = document.getElementById('search-input');
    renderProducts(filter, searchInput ? searchInput.value : "");
}

/* ──────────────── RENDERING PRODUCTS ──────────────── */
function renderProducts(filter, searchQuery = "") {
    const container = document.getElementById("products-container");
    if (!container) return;
    
    container.innerHTML = "";

    let filtered = filter === 'all'
        ? products
        : products.filter(p => p.category === filter);

    if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(p => 
            p.title.toLowerCase().includes(query) || 
            (p.category && p.category.toLowerCase().includes(query)) ||
            (p.description && p.description.toLowerCase().includes(query))
        );
    }

    if (filtered.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; color: var(--text-light); font-size: 1.1rem; padding: 3rem;">
                <i class="fas fa-seedling" style="font-size: 2.5rem; color: #cbd5e1; margin-bottom: 1rem; display: block;"></i>
                No fresh products found matching your search. Try another harvest category!
            </div>
        `;
        return;
    }

    filtered.forEach(product => {
        const cartItem = cart.find(item => item.id === product.id);
        const quantity = cartItem ? cartItem.quantity : 0;

        const card = document.createElement("div");
        card.className = "product-card";
        card.style.transformStyle = "preserve-3d";

        card.innerHTML = `
            <div class="product-image" style="background-image: url('${product.image}'); background-size: cover; background-position: center; transform: translateZ(30px);">
                <span class="organic-tag" style="transform: translateZ(40px);">${product.badge || '100% Organic'}</span>
            </div>
            <div class="product-info" style="transform: translateZ(30px);">
                <span class="product-category" style="text-transform: capitalize;">${product.category}</span>
                <h3 class="product-title">${product.title}</h3>
                <div class="product-price">₹${product.price} <span>${product.unit}</span></div>
                <div class="product-actions" style="margin-top: 1rem;">
                    ${quantity > 0 ? `
                        <div class="quantity-controls" style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem; justify-content: center;">
                            <button class="qty-btn" onclick="reduceQuantity(${product.id})" style="background: var(--bg-light); border: none; width: 30px; height: 30px; border-radius: 50%; cursor: pointer; color: var(--primary);"><i class="fas fa-minus"></i></button>
                            <span style="font-weight: 600; font-size: 1.1rem; min-width: 20px; text-align: center;">${quantity}</span>
                            <button class="qty-btn" onclick="addToCart(${product.id})" style="background: var(--bg-light); border: none; width: 30px; height: 30px; border-radius: 50%; cursor: pointer; color: var(--primary);"><i class="fas fa-plus"></i></button>
                        </div>
                    ` : `
                        <button class="add-to-cart" onclick="addToCart(${product.id})" style="width: 100%;">
                            <i class="fas fa-cart-plus"></i> Add to Cart
                        </button>
                    `}
                    <button class="buy-now" onclick="buyNow(${product.id})" style="width: 100%; margin-top: 0.5rem;">
                        <i class="fas fa-bolt"></i> Buy Now
                    </button>
                </div>
            </div>
        `;

        container.appendChild(card);
    });

    if (typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(document.querySelectorAll(".product-card"), {
            max: 15,
            speed: 400,
            glare: true,
            "max-glare": 0.3,
            scale: 1.03
        });
    }
}

/* ──────────────── FILTER & SEARCH ──────────────── */
function setupFilters() {
    const btns = document.querySelectorAll(".filter-btn");
    btns.forEach(btn => {
        btn.addEventListener("click", (e) => {
            btns.forEach(b => b.classList.remove("active"));
            e.target.classList.add("active");
            const searchInput = document.getElementById('search-input');
            renderProducts(e.target.getAttribute("data-filter"), searchInput ? searchInput.value : "");
        });
    });
}

function setupSearch() {
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');
    
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', (e) => {
            e.preventDefault();
            searchInput.classList.toggle('active');
            if (searchInput.classList.contains('active')) {
                searchInput.focus();
            }
        });

        searchInput.addEventListener('input', (e) => {
            const activeFilterBtn = document.querySelector('.filter-btn.active');
            const currentFilter = activeFilterBtn ? activeFilterBtn.getAttribute('data-filter') : 'all';
            renderProducts(currentFilter, e.target.value);
            
            if (e.target.value.trim() !== "") {
                const shopSection = document.getElementById('shop');
                if (shopSection) shopSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }
}

/* ──────────────── REVIEWS LOADER ──────────────── */
async function loadLiveReviews() {
    const container = document.getElementById('reviews-container');
    if (!container) return;

    try {
        const res = await fetch('/api/reviews');
        const data = await res.json();

        if (data.success && Array.isArray(data.reviews)) {
            container.innerHTML = data.reviews.map(r => `
                <div class="review-card">
                    <div>
                        <div class="review-stars">
                            ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}
                        </div>
                        <p class="review-text">"${r.comment}"</p>
                    </div>
                    <div class="review-author">
                        <div class="review-avatar">${r.userName ? r.userName.charAt(0) : 'U'}</div>
                        <div>
                            <strong style="font-size: 0.95rem; color: var(--primary-dark);">${r.userName}</strong>
                            <div style="font-size: 0.8rem; color: var(--text-light);"><i class="fas fa-check-circle" style="color: #166534;"></i> Verified Customer</div>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    } catch (e) {
        console.error("Reviews load err:", e);
    }
}

/* ──────────────── CONTACT FORM ──────────────── */
function setupContactForm() {
    const form = document.getElementById('inquiry-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"]');
        const origText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Sending message...';
        submitBtn.disabled = true;

        const payload = {
            name: document.getElementById('inq-name').value.trim(),
            email: document.getElementById('inq-email').value.trim(),
            phone: document.getElementById('inq-phone').value.trim(),
            subject: document.getElementById('inq-subject').value,
            message: document.getElementById('inq-message').value.trim()
        };

        try {
            const res = await fetch('/api/inquiries', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();

            if (data.success) {
                const msgBox = document.getElementById('inq-response-msg');
                msgBox.style.display = 'block';
                msgBox.className = 'alert-box alert-success';
                msgBox.textContent = 'Thank you! Your message and visit inquiry have been received by our farm team.';
                form.reset();
            } else {
                alert(data.error || 'Failed to submit inquiry.');
            }
        } catch (err) {
            alert('Error sending inquiry. Please try again.');
        } finally {
            submitBtn.innerHTML = origText;
            submitBtn.disabled = false;
        }
    });
}

/* ──────────────── QUICK TRACKING ──────────────── */
function setupQuickTracking() {
    const form = document.getElementById('quick-track-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('quick-track-input');
        if (input && input.value.trim()) {
            window.location.href = `track.html?order=${encodeURIComponent(input.value.trim())}`;
        }
    });
}

/* ──────────────── HOME BANNER CAROUSEL ──────────────── */
function setupBannerCarousel() {
    const container = document.getElementById('banner-slides-container');
    const slides = document.querySelectorAll('.banner-slide');
    const dots = document.querySelectorAll('.banner-dot');
    const prevBtn = document.getElementById('banner-prev-btn');
    const nextBtn = document.getElementById('banner-next-btn');

    if (!container || slides.length === 0) return;

    let currentIndex = 0;
    let autoPlayInterval = null;

    function goToSlide(index) {
        if (index < 0) index = slides.length - 1;
        if (index >= slides.length) index = 0;
        currentIndex = index;

        container.style.transform = `translateX(-${currentIndex * 100}%)`;

        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentIndex);
        });
    }

    function nextSlide() {
        goToSlide(currentIndex + 1);
    }

    function prevSlide() {
        goToSlide(currentIndex - 1);
    }

    if (nextBtn) nextBtn.addEventListener('click', () => {
        nextSlide();
        resetAutoPlay();
    });

    if (prevBtn) prevBtn.addEventListener('click', () => {
        prevSlide();
        resetAutoPlay();
    });

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            goToSlide(index);
            resetAutoPlay();
        });
    });

    function startAutoPlay() {
        autoPlayInterval = setInterval(nextSlide, 5500);
    }

    function resetAutoPlay() {
        clearInterval(autoPlayInterval);
        startAutoPlay();
    }

    // Pause on hover
    const carouselWrapper = document.getElementById('banner-carousel');
    if (carouselWrapper) {
        carouselWrapper.addEventListener('mouseenter', () => clearInterval(autoPlayInterval));
        carouselWrapper.addEventListener('mouseleave', () => startAutoPlay());
    }

    // Touch swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    if (carouselWrapper) {
        carouselWrapper.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        carouselWrapper.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            if (touchStartX - touchEndX > 50) {
                nextSlide();
                resetAutoPlay();
            } else if (touchEndX - touchStartX > 50) {
                prevSlide();
                resetAutoPlay();
            }
        }, { passive: true });
    }

    startAutoPlay();
}

window.copyBannerCoupon = function(code, element) {
    if (!code) return;
    navigator.clipboard.writeText(code).then(() => {
        const originalText = element.innerHTML;
        element.innerHTML = `<i class="fas fa-check"></i> Copied! (${code})`;
        element.style.background = '#d4a373';
        element.style.color = '#1b4332';
        setTimeout(() => {
            element.innerHTML = originalText;
            element.style.background = '';
            element.style.color = '';
        }, 2200);
    }).catch(() => {
        alert(`Coupon Code: ${code} - Apply at checkout!`);
    });
};

