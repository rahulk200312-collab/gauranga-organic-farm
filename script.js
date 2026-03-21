/* ─────────────────────────────────────────────
   GAURANGA ORGANIC FARM - MOCK DATA & LOGIC
────────────────────────────────────────────── */

const products = [
    {
        id: 1,
        title: "Fresh Desi Tomatoes",
        category: "vegetables",
        price: 60,
        unit: "/ kg",
        image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=1200&auto=format&fit=crop&q=100"
    },
    {
        id: 2,
        title: "Pure A2 Gir Cow Milk",
        category: "dairy",
        price: 90,
        unit: "/ liter",
        image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=1200&auto=format&fit=crop&q=100"
    },
    {
        id: 3,
        title: "Organic Spinach (Palak)",
        category: "vegetables",
        price: 40,
        unit: "/ bunch",
        image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=1200&auto=format&fit=crop&q=100"
    },
    {
        id: 4,
        title: "Farm Fresh Mangoes",
        category: "fruits",
        price: 250,
        unit: "/ dozen",
        image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=1200&auto=format&fit=crop&q=100"
    },
    {
        id: 5,
        title: "A2 Cultured Ghee",
        category: "dairy",
        price: 1800,
        unit: "/ kg",
        image: "images/ghee.jpg"
    },
    {
        id: 6,
        title: "Organic Potatoes",
        category: "vegetables",
        price: 45,
        unit: "/ kg",
        image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=1200&auto=format&fit=crop&q=100"
    },
    {
        id: 7,
        title: "Farm Fresh Carrots",
        category: "vegetables",
        price: 55,
        unit: "/ kg",
        image: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=1200&auto=format&fit=crop&q=100"
    },
    {
        id: 8,
        title: "Organic Red Onions",
        category: "vegetables",
        price: 35,
        unit: "/ kg",
        image: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=1200&auto=format&fit=crop&q=100"
    },
    {
        id: 9,
        title: "Sweet Apples",
        category: "fruits",
        price: 180,
        unit: "/ kg",
        image: "https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?w=1200&auto=format&fit=crop&q=100"
    },
    {
        id: 10,
        title: "Ripe Bananas",
        category: "fruits",
        price: 60,
        unit: "/ dozen",
        image: "images/ripe_bananas.png"
    },
    {
        id: 11,
        title: "Fresh White Butter (Makhan)",
        category: "dairy",
        price: 600,
        unit: "/ kg",
        image: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=1200&auto=format&fit=crop&q=100"
    },
    {
        id: 12,
        title: "Traditional Farm Curd (Dahi)",
        category: "dairy",
        price: 120,
        unit: "/ kg",
        image: "https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?w=1200&auto=format&fit=crop&q=100"
    },
    {
        id: 13,
        title: "A2 Paneer (Cottage Cheese)",
        category: "dairy",
        price: 450,
        unit: "/ kg",
        image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=1200&auto=format&fit=crop&q=100"
    },
    {
        id: 14,
        title: "Fresh Watermelon",
        category: "fruits",
        price: 40,
        unit: "/ kg",
        image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=1200&auto=format&fit=crop&q=100"
    },
    {
        id: 15,
        title: "Organic Green Peas",
        category: "vegetables",
        price: 90,
        unit: "/ kg",
        image: "images/organic_green_peas.png"
    }
];

let cart = JSON.parse(localStorage.getItem('cart')) || [];

document.addEventListener("DOMContentLoaded", () => {
    updateCartUI();
    renderProducts('all');
    setupFilters();
    setupSearch();
    setupCartDrawer();
});

function setupCartDrawer() {
    const cartIcon = document.querySelector(".cart-icon");
    // Prevent default link behavior if we want a drawer on index.html
    // But checkout.html is already linked. Let's make the cart icon in navbar open a drawer
    // and provide a checkout button inside the drawer.
    
    // For now, let's just make the cart count dynamic
    updateCartUI();
}

function updateCartUI() {
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElement = document.querySelector(".cart-count");
    if (cartCountElement) {
        cartCountElement.innerText = totalCount;
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    localStorage.setItem('cartCount', totalCount); // Keep for compatibility if needed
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

function renderProducts(filter, searchQuery = "") {
    const container = document.getElementById("products-container");
    if (!container) return;
    
    container.innerHTML = "";

    let filtered = filter === 'all'
        ? products
        : products.filter(p => p.category === filter);

    if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(p => p.title.toLowerCase().includes(query) || p.category.toLowerCase().includes(query));
    }

    if (filtered.length === 0) {
        container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-light); font-size: 1.2rem; padding: 2rem;">No fresh products found matching your search. Try another keyword!</p>`;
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
                <span class="organic-tag" style="transform: translateZ(40px);">100% Organic</span>
            </div>
            <div class="product-info" style="transform: translateZ(30px);">
                <span class="product-category">${product.category}</span>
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
            scale: 1.05
        });
    }
}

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

    // Animation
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

function refreshCurrentView() {
    const activeFilterBtn = document.querySelector('.filter-btn.active');
    const filter = activeFilterBtn ? activeFilterBtn.getAttribute('data-filter') : 'all';
    const searchInput = document.getElementById('search-input');
    renderProducts(filter, searchInput ? searchInput.value : "");
}

window.buyNow = function (productId) {
    const product = products.find(p => p.id === productId);
    if (product) {
        const existingItem = cart.find(item => item.id === productId);
        if (existingItem) {
            // Already in cart, maybe just redirect or increment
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
        window.location.href = "checkout.html";
    }
};

