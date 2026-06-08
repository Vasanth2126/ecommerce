let cart = JSON.parse(localStorage.getItem("cart")) || [];
let allProducts = [];

// LOAD PRODUCTS
async function loadProducts() {
    try {
        const productList = document.getElementById("product-list");
        productList.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--muted)">
            <i class="fa-solid fa-spinner fa-spin" style="font-size:32px;margin-bottom:12px;display:block"></i>Loading products...
        </div>`;

        const response = await fetch(`${API}/products`);
        const products = await response.json();
        allProducts = products;
        displayProducts(products);
    } catch (error) {
        console.log(error);
        document.getElementById("product-list").innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--danger)">
            <i class="fa-solid fa-triangle-exclamation" style="font-size:32px;margin-bottom:12px;display:block"></i>Failed to load products. Is the server running?
        </div>`;
    }
}

// DISPLAY PRODUCTS
function displayProducts(products) {
    const productList = document.getElementById("product-list");
    productList.innerHTML = "";

    if (products.length === 0) {
        productList.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--muted)">
            <i class="fa-solid fa-box-open" style="font-size:40px;margin-bottom:12px;display:block;color:var(--border)"></i>
            No products found
        </div>`;
        return;
    }

    products.forEach(product => {
        const stars = "★".repeat(Math.round(product.rating || 4)) + "☆".repeat(5 - Math.round(product.rating || 4));
        const inStock = product.stock > 0 || product.stock === undefined;

        productList.innerHTML += `
        <div class="product">
            <div class="product-img-wrap">
                <img src="${product.image || 'https://via.placeholder.com/400x240?text=No+Image'}" 
                     alt="${product.name}" 
                     onerror="this.src='https://via.placeholder.com/400x240?text=No+Image'" />
            </div>
            <div class="product-content">
                <div class="product-category">${product.category || 'General'}</div>
                <h3>${product.name}</h3>
                <div class="product-price">₹${product.price.toLocaleString('en-IN')}</div>
                <div class="rating">${stars} <span style="color:var(--muted);font-size:12px">(${product.numReviews || 0})</span></div>
                ${!inStock ? '<p style="color:var(--danger);font-size:12px;font-weight:600;margin-bottom:10px">Out of Stock</p>' : ''}
                <div class="quantity-box">
                    <button onclick="decreaseQty('${product._id}')">−</button>
                    <span id="qty-${product._id}">1</span>
                    <button onclick="increaseQty('${product._id}')">+</button>
                </div>
                <div class="buttons">
                    <button class="btn btn-accent" onclick="addToWishlist('${product.name}', ${product.price}, '${product.image}')">
                        ❤ Wishlist
                    </button>
                    <button class="btn btn-primary" onclick="addToCart('${product.name}', ${product.price}, '${product._id}')" ${!inStock ? 'disabled style="opacity:0.5;cursor:not-allowed"' : ''}>
                        Add to Cart
                    </button>
                    <a href="product.html?id=${product._id}" style="text-decoration:none">
                        <button class="btn btn-outline">View Details</button>
                    </a>
                </div>
            </div>
        </div>`;
    });
}

// SEARCH
function searchProducts() {
    const val = document.getElementById("searchInput").value.toLowerCase();
    const filtered = allProducts.filter(p => p.name.toLowerCase().includes(val) || (p.description || "").toLowerCase().includes(val));
    displayProducts(filtered);
}

// FILTER
function filterProducts(category) {
    document.querySelectorAll(".category-buttons button").forEach(b => b.classList.remove("active"));
    event.target.classList.add("active");

    if (category === "All") { displayProducts(allProducts); return; }
    displayProducts(allProducts.filter(p => p.category === category));
}

// QTY
function increaseQty(id) {
    const el = document.getElementById(`qty-${id}`);
    el.innerText = parseInt(el.innerText) + 1;
}

function decreaseQty(id) {
    const el = document.getElementById(`qty-${id}`);
    const qty = parseInt(el.innerText);
    if (qty > 1) el.innerText = qty - 1;
}

// ADD TO CART
function addToCart(name, price, id) {
    const quantity = parseInt(document.getElementById(`qty-${id}`).innerText);
    let existing = cart.find(i => i.name === name);
    if (existing) { existing.quantity += quantity; }
    else { cart.push({ name, price, quantity, id }); }
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCounts();
    showToast(`${name} added to cart 🛒`);
}

// ADD TO WISHLIST
function addToWishlist(name, price, image) {
    let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    if (wishlist.find(i => i.name === name)) { showToast("Already in wishlist"); return; }
    wishlist.push({ name, price, image });
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    updateCounts();
    showToast(`${name} added to wishlist ❤️`);
}

// TOAST
function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) { alert(message); return; }
    toast.innerText = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2500);
}

// UPDATE COUNTS
function updateCounts() {
    const cartData = JSON.parse(localStorage.getItem("cart")) || [];
    const wishlistData = JSON.parse(localStorage.getItem("wishlist")) || [];
    const cartCount = document.getElementById("cart-count");
    const wishlistCount = document.getElementById("wishlist-count");
    if (cartCount) cartCount.innerText = cartData.reduce((sum, i) => sum + i.quantity, 0);
    if (wishlistCount) wishlistCount.innerText = wishlistData.length;
}

updateCounts();
loadProducts();