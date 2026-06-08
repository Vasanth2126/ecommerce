const API = "http://localhost:5000/api";

function getToken() {
    return localStorage.getItem("token");
}

function getUser() {
    const u = localStorage.getItem("user");
    return u ? JSON.parse(u) : null;
}

function isLoggedIn() {
    return !!getToken();
}

function authHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${getToken()}`
    };
}

function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = "login.html";
    }
}

function logoutUser() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userName");
    window.location.href = "login.html";
}

function initNavbar() {
    const user = getUser();
    const nameEl = document.getElementById("user-name");
    if (nameEl && user) nameEl.innerText = user.name || user.email;

    const cartData = JSON.parse(localStorage.getItem("cart")) || [];
    const wishlistData = JSON.parse(localStorage.getItem("wishlist")) || [];
    const cartCount = document.getElementById("cart-count");
    const wishlistCount = document.getElementById("wishlist-count");
    if (cartCount) cartCount.innerText = cartData.length;
    if (wishlistCount) wishlistCount.innerText = wishlistData.length;
}