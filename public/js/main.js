// Global variables
let cart = [];
let currentUser = null;
let products = [];
let wishlist = [];

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize application
async function initializeApp() {
    await loadProducts();
    await checkUserSession();
    await loadCart();
    await loadWishlist();
    updateCartBadge();
    setupEventListeners();
    
    // Initialize page-specific functionality
    const path = window.location.pathname;
    switch(path) {
        case '/':
            initHomePage();
            break;
        case '/products':
            initProductsPage();
            break;
        case '/cart':
            initCartPage();
            break;
        case '/checkout':
            initCheckoutPage();
            break;
        case '/login':
            initLoginPage();
            break;
        case '/register':
            initRegisterPage();
            break;
        case '/dashboard':
            initDashboardPage();
            break;
    }
}

// Load products from API
async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        products = await response.json();
    } catch (error) {
        console.error('Error loading products:', error);
        showAlert('Error loading products', 'error');
    }
}

// Check user session
async function checkUserSession() {
    try {
        const response = await fetch('/api/user');
        if (response.ok) {
            currentUser = await response.json();
            updateUserUI();
        }
    } catch (error) {
        console.log('No active session');
    }
}

// Load cart from API
async function loadCart() {
    try {
        const response = await fetch('/api/cart');
        cart = await response.json();
    } catch (error) {
        console.error('Error loading cart:', error);
    }
}

// Update cart badge
function updateCartBadge() {
    const cartBadge = document.querySelector('.cart-badge');
    if (cartBadge) {
        const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadge.textContent = itemCount;
        cartBadge.style.display = itemCount > 0 ? 'inline' : 'none';
    }
}

// Update user UI
function updateUserUI() {
    const authLinks = document.querySelectorAll('.auth-link');
    const userGreeting = document.querySelector('.user-greeting');
    
    authLinks.forEach(link => {
        if (currentUser) {
            if (link.textContent === 'Login' || link.textContent === 'Register') {
                link.style.display = 'none';
            } else if (link.textContent === 'Logout' || link.textContent === 'My Account') {
                link.style.display = 'block';
            }
        } else {
            if (link.textContent === 'Logout' || link.textContent === 'My Account') {
                link.style.display = 'none';
            } else {
                link.style.display = 'block';
            }
        }
    });
    
    if (userGreeting && currentUser) {
        userGreeting.textContent = `Hello, ${currentUser.fullName}!`;
        userGreeting.style.display = 'block';
    } else if (userGreeting) {
        userGreeting.style.display = 'none';
    }
}

// Setup global event listeners
function setupEventListeners() {
    // Logout functionality
    const logoutBtn = document.querySelector('a[href="/logout"]');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            await logout();
        });
    }
}

// Home page initialization
function initHomePage() {
    displayFeaturedProducts();
}

// Display featured products on home page
function displayFeaturedProducts() {
    const featuredContainer = document.getElementById('featured-products');
    if (!featuredContainer) return;
    
    const featuredProducts = products.slice(0, 3);
    
    featuredContainer.innerHTML = featuredProducts.map(product => `
        <div class="product-card fade-in">
            <div class="product-image" style="position: relative;">
                <img src="/images/${product.image}" alt="${product.name}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.onerror=null;this.src='/images/default.svg';">
                <button class="wishlist-btn" data-product-id="${product.id}" onclick="toggleWishlist(${product.id})" 
                        style="position: absolute; top: 0.5rem; right: 0.5rem; background: white; border: none; border-radius: 50%; 
                               width: 40px; height: 40px; cursor: pointer; font-size: 1.2rem; box-shadow: 0 2px 5px rgba(0,0,0,0.2);">
                    🤍
                </button>
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                ${generateStarRating(product.rating || 0, product.reviewCount || 0)}
                <div class="product-price">${product.price.toFixed(2)}Tk</div>
                <div class="product-actions">
                    <div class="quantity-selector">
                        <button class="quantity-btn" onclick="changeQuantity(${product.id}, -1)">-</button>
                        <input type="number" class="quantity-input" id="qty-${product.id}" value="1" min="1">
                        <button class="quantity-btn" onclick="changeQuantity(${product.id}, 1)">+</button>
                    </div>
                    <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    updateWishlistButtons();
}

// Products page initialization
function initProductsPage() {
    displayProducts();
    setupProductFilters();
}

// Display all products
function displayProducts(productsToShow = products) {
    const productsContainer = document.getElementById('products-container');
    if (!productsContainer) return;
    
    if (productsToShow.length === 0) {
        productsContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🥬</div>
                <h3>No products found</h3>
                <p>Try adjusting your search or filters</p>
            </div>
        `;
        return;
    }
    
    productsContainer.innerHTML = productsToShow.map(product => `
        <div class="product-card fade-in">
            <div class="product-image" style="position: relative;">
                <img src="/images/${product.image}" alt="${product.name}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.onerror=null;this.src='/images/default.svg';">
                <button class="wishlist-btn" data-product-id="${product.id}" onclick="toggleWishlist(${product.id})" 
                        style="position: absolute; top: 0.5rem; right: 0.5rem; background: white; border: none; border-radius: 50%; 
                               width: 40px; height: 40px; cursor: pointer; font-size: 1.2rem; box-shadow: 0 2px 5px rgba(0,0,0,0.2);">
                    🤍
                </button>
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                ${generateStarRating(product.rating || 0, product.reviewCount || 0)}
                <div class="product-price">${product.price.toFixed(2)} Tk</div>
                <div class="product-stock" style="color: ${product.stock < 10 ? '#ff6b35' : '#4CAF50'}; font-weight: 500;">
                    ${product.stock < 10 ? '⚠️ Low Stock:' : 'Stock:'} ${product.stock}
                </div>
                <div class="product-actions">
                    <div class="quantity-selector">
                        <button class="quantity-btn" onclick="changeQuantity(${product.id}, -1)">-</button>
                        <input type="number" class="quantity-input" id="qty-${product.id}" value="1" min="1" max="${product.stock}">
                        <button class="quantity-btn" onclick="changeQuantity(${product.id}, 1)">+</button>
                    </div>
                    <button class="add-to-cart-btn" onclick="addToCart(${product.id})" ${product.stock === 0 ? 'disabled' : ''}>
                        ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                </div>
                <button onclick="viewProductDetails(${product.id})" class="btn btn-secondary" 
                        style="width: 100%; margin-top: 0.5rem; padding: 0.5rem;">
                    View Details & Reviews
                </button>
            </div>
        </div>
    `).join('');
    
    updateWishlistButtons();
}

// Setup product filters
function setupProductFilters() {
    const categoryFilter = document.getElementById('category-filter');
    const searchInput = document.getElementById('search-input');
    const sortSelect = document.getElementById('sort-select');
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterProducts);
    }
    
    if (searchInput) {
        searchInput.addEventListener('input', filterProducts);
    }
    
    if (sortSelect) {
        sortSelect.addEventListener('change', filterProducts);
    }
}

// Filter products
function filterProducts() {
    const category = document.getElementById('category-filter')?.value || 'all';
    const search = document.getElementById('search-input')?.value.toLowerCase() || '';
    const sort = document.getElementById('sort-select')?.value || 'name';
    
    let filteredProducts = products.filter(product => {
        const matchesCategory = category === 'all' || product.category === category;
        const matchesSearch = product.name.toLowerCase().includes(search) || 
                             product.description.toLowerCase().includes(search);
        return matchesCategory && matchesSearch;
    });
    
    // Sort products
    filteredProducts.sort((a, b) => {
        switch(sort) {
            case 'price-low':
                return a.price - b.price;
            case 'price-high':
                return b.price - a.price;
            case 'name':
            default:
                return a.name.localeCompare(b.name);
        }
    });
    
    displayProducts(filteredProducts);
}

// Change quantity
function changeQuantity(productId, change) {
    const qtyInput = document.getElementById(`qty-${productId}`);
    if (!qtyInput) return;
    
    const currentQty = parseInt(qtyInput.value);
    const newQty = Math.max(1, currentQty + change);
    const product = products.find(p => p.id === productId);
    
    if (product && newQty <= product.stock) {
        qtyInput.value = newQty;
    }
}

// Add to cart
async function addToCart(productId) {
    const qtyInput = document.getElementById(`qty-${productId}`);
    const quantity = qtyInput ? parseInt(qtyInput.value) : 1;
    
    try {
        const response = await fetch('/api/cart/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ productId, quantity })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            cart = result.cart;
            updateCartBadge();
            showAlert('Product added to cart!', 'success');
            
            // Reset quantity input
            if (qtyInput) {
                qtyInput.value = 1;
            }
        } else {
            showAlert(result.message, 'error');
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        showAlert('Error adding product to cart', 'error');
    }
}

// Cart page initialization
function initCartPage() {
    displayCart();
}

// Display cart
function displayCart() {
    const cartContainer = document.getElementById('cart-items');
    const cartSummary = document.getElementById('cart-summary');
    
    if (!cartContainer) return;
    
    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🛒</div>
                <h3>Your cart is empty</h3>
                <p>Add some fresh vegetables to get started!</p>
                <a href="/products" class="btn">Shop Now</a>
            </div>
        `;
        if (cartSummary) cartSummary.style.display = 'none';
        return;
    }
    
        cartContainer.innerHTML = cart.map(item => `
        <div class="cart-item fade-in">
            <img class="cart-item-image" src="/images/${item.image}" alt="${item.name}" onerror="this.onerror=null;this.src='/images/default.svg';">
            <div class="cart-item-info">
                <h3 class="cart-item-name">${item.name}</h3>
                <div class="cart-item-price">${item.price.toFixed(2)}TK each</div>
            </div>
            <div class="cart-item-actions">
                <div class="quantity-selector">
                    <button class="quantity-btn" onclick="updateCartQuantity(${item.productId}, ${item.quantity - 1})">-</button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateCartQuantity(${item.productId}, ${item.quantity + 1})">+</button>
                </div>
                <div class="item-total">${(item.price * item.quantity).toFixed(2)} TK</div>
                <button class="remove-btn" onclick="removeFromCart(${item.productId})">Remove</button>
            </div>
        </div>
    `).join('');
    
    // Update cart summary
    if (cartSummary) {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartSummary.innerHTML = `
            <div class="total-price">Total: ${total.toFixed(2)} TK</div>
            <a href="/checkout" class="btn" style="width: 100%; text-align: center;">Proceed to Checkout</a>
        `;
        cartSummary.style.display = 'block';
    }
}

// Update cart quantity
async function updateCartQuantity(productId, newQuantity) {
    try {
        const response = await fetch(`/api/cart/${productId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ quantity: newQuantity })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            cart = result.cart;
            updateCartBadge();
            displayCart();
        } else {
            showAlert(result.message, 'error');
        }
    } catch (error) {
        console.error('Error updating cart:', error);
        showAlert('Error updating cart', 'error');
    }
}

// Remove from cart
async function removeFromCart(productId) {
    try {
        const response = await fetch(`/api/cart/${productId}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (response.ok) {
            cart = result.cart;
            updateCartBadge();
            displayCart();
            showAlert('Item removed from cart', 'success');
        } else {
            showAlert(result.message, 'error');
        }
    } catch (error) {
        console.error('Error removing from cart:', error);
        showAlert('Error removing item from cart', 'error');
    }
}

// Checkout page initialization
function initCheckoutPage() {
    if (!currentUser) {
        window.location.href = '/login';
        return;
    }
    
    if (cart.length === 0) {
        window.location.href = '/cart';
        return;
    }
    
    displayOrderSummary();
    setupCheckoutForm();
}

// Display order summary
function displayOrderSummary() {
    const orderSummary = document.getElementById('order-summary');
    if (!orderSummary) return;
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    orderSummary.innerHTML = `
        <h3>Order Summary</h3>
        ${cart.map(item => `
            <div class="order-item">
                <span>${item.name} x ${item.quantity}</span>
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join('')}
        <div class="order-total">
            <strong>Total: $${total.toFixed(2)}</strong>
        </div>
    `;
}

// Setup checkout form
function setupCheckoutForm() {
    const checkoutForm = document.getElementById('checkout-form');
    if (!checkoutForm) return;
    
    checkoutForm.addEventListener('submit', handleCheckout);
}

// Handle checkout
async function handleCheckout(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const orderData = {
        shippingAddress: {
            fullName: formData.get('fullName'),
            address: formData.get('address'),
            city: formData.get('city'),
            postalCode: formData.get('postalCode'),
            country: formData.get('country')
        },
        paymentMethod: formData.get('paymentMethod')
    };
    
    try {
        const submitBtn = event.target.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading"></span> Processing...';
        
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            cart = [];
            updateCartBadge();
            showAlert('Order placed successfully!', 'success');
            setTimeout(() => {
                window.location.href = '/';
            }, 2000);
        } else {
            showAlert(result.message, 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Place Order';
        }
    } catch (error) {
        console.error('Error placing order:', error);
        showAlert('Error placing order', 'error');
        const submitBtn = event.target.querySelector('button[type="submit"]');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Place Order';
    }
}

// Login page initialization
function initLoginPage() {
    if (currentUser) {
        window.location.href = '/';
        return;
    }
    
    setupLoginForm();
}

// Setup login form
function setupLoginForm() {
    const loginForm = document.getElementById('login-form');
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', handleLogin);
}

// Handle login
async function handleLogin(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const loginData = {
        email: formData.get('email'),
        password: formData.get('password')
    };
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loginData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            currentUser = result.user;
            showAlert('Login successful!', 'success');
            setTimeout(() => {
                window.location.href = '/';
            }, 1000);
        } else {
            showAlert(result.message, 'error');
        }
    } catch (error) {
        console.error('Error logging in:', error);
        showAlert('Error logging in', 'error');
    }
}

// Dashboard page initialization
function initDashboardPage() {
    if (!currentUser) {
        window.location.href = '/login';
        return;
    }
}

// Register page initialization
function initRegisterPage() {
    if (currentUser) {
        window.location.href = '/';
        return;
    }
    
    setupRegisterForm();
}

// Setup register form
function setupRegisterForm() {
    const registerForm = document.getElementById('register-form');
    if (!registerForm) return;
    
    registerForm.addEventListener('submit', handleRegister);
}

// Handle register
async function handleRegister(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');
    
    if (password !== confirmPassword) {
        showAlert('Passwords do not match', 'error');
        return;
    }
    
    const registerData = {
        email: formData.get('email'),
        password: password,
        fullName: formData.get('fullName')
    };
    
    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(registerData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            currentUser = result.user;
            showAlert('Registration successful!', 'success');
            setTimeout(() => {
                window.location.href = '/';
            }, 1000);
        } else {
            showAlert(result.message, 'error');
        }
    } catch (error) {
        console.error('Error registering:', error);
        showAlert('Error registering', 'error');
    }
}

// Logout
async function logout() {
    try {
        const response = await fetch('/api/logout', {
            method: 'POST'
        });
        
        if (response.ok) {
            currentUser = null;
            cart = [];
            updateCartBadge();
            showAlert('Logged out successfully', 'success');
            setTimeout(() => {
                window.location.href = '/';
            }, 1000);
        }
    } catch (error) {
        console.error('Error logging out:', error);
    }
}

// Show alert
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} fade-in`;
    alertDiv.textContent = message;
    
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());
    
    // Add new alert to top of main content
    const main = document.querySelector('main') || document.body;
    main.insertBefore(alertDiv, main.firstChild);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Toggle wishlist
async function toggleWishlist(productId) {
    const isInWishlist = wishlist.some(item => item.id === productId);
    
    if (isInWishlist) {
        await removeFromWishlist(productId);
    } else {
        await addToWishlist(productId);
    }
}

// View product details (modal/popup)
function viewProductDetails(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    // Create modal overlay
    const modalOverlay = document.createElement('div');
    modalOverlay.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8);
        z-index: 1000; display: flex; align-items: center; justify-content: center;
    `;
    
    const modal = document.createElement('div');
    modal.style.cssText = `
        background: white; border-radius: 15px; max-width: 600px; max-height: 80vh; overflow-y: auto;
        margin: 2rem; position: relative;
    `;
    
    modal.innerHTML = `
        <div style="padding: 2rem;">
            <button onclick="this.closest('.modal-overlay').remove()" 
                    style="position: absolute; top: 1rem; right: 1rem; background: none; border: none; 
                           font-size: 1.5rem; cursor: pointer; color: #999;">✕</button>
            <div style="text-align: center; margin-bottom: 2rem;">
                <img src="/images/${product.image}" alt="${product.name}" style="width: 100%; max-height: 300px; object-fit: cover; border-radius: 10px; margin-bottom: 1rem;" onerror="this.onerror=null;this.src='/images/default.svg';">
                <h2 style="margin: 0 0 0.5rem 0; color: #333;">${product.name}</h2>
                ${generateStarRating(product.rating || 0, product.reviewCount || 0)}
                <div style="font-size: 1.5rem; color: #4CAF50; font-weight: bold; margin: 1rem 0;">$${product.price.toFixed(2)}</div>
            </div>
            
            <div style="margin-bottom: 2rem;">
                <h3 style="color: #333; margin-bottom: 1rem;">Description</h3>
                <p style="color: #666; line-height: 1.6;">${product.description}</p>
                <p style="color: ${product.stock < 10 ? '#ff6b35' : '#4CAF50'}; font-weight: 500; margin-top: 1rem;">
                    ${product.stock < 10 ? '⚠️ Low Stock:' : 'In Stock:'} ${product.stock} available
                </p>
            </div>
            
            <div style="margin-bottom: 2rem;">
                <h3 style="color: #333; margin-bottom: 1rem;">Customer Reviews</h3>
                <div id="product-reviews"></div>
            </div>
            
            ${currentUser ? `
                <div style="margin-bottom: 2rem; padding: 1.5rem; background: #f8f9fa; border-radius: 10px;">
                    <h4 style="color: #333; margin-bottom: 1rem;">Write a Review</h4>
                    <form id="review-form" onsubmit="handleReviewSubmit(event, ${product.id})">
                        <div style="margin-bottom: 1rem;">
                            <label style="display: block; margin-bottom: 0.5rem; color: #333;">Rating:</label>
                            <select name="rating" required style="padding: 0.5rem; border: 1px solid #ddd; border-radius: 5px;">
                                <option value="">Select Rating</option>
                                <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
                                <option value="4">⭐⭐⭐⭐☆ Good</option>
                                <option value="3">⭐⭐⭐☆☆ Average</option>
                                <option value="2">⭐⭐☆☆☆ Poor</option>
                                <option value="1">⭐☆☆☆☆ Terrible</option>
                            </select>
                        </div>
                        <div style="margin-bottom: 1rem;">
                            <label style="display: block; margin-bottom: 0.5rem; color: #333;">Comment:</label>
                            <textarea name="comment" required rows="3" 
                                      style="width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 5px; resize: vertical;" 
                                      placeholder="Share your experience with this product..."></textarea>
                        </div>
                        <button type="submit" class="btn" style="width: 100%;">
                            Submit Review
                        </button>
                    </form>
                </div>
            ` : ''}
            
            <div style="display: flex; gap: 1rem; align-items: center;">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <button onclick="changeQuantity(${product.id}, -1)" 
                            style="background: #f0f0f0; border: none; width: 30px; height: 30px; border-radius: 50%; cursor: pointer;">
                        -
                    </button>
                    <input type="number" id="qty-${product.id}" value="1" min="1" max="${product.stock}" 
                           style="width: 60px; text-align: center; border: 1px solid #ddd; border-radius: 5px; padding: 0.5rem;">
                    <button onclick="changeQuantity(${product.id}, 1)" 
                            style="background: #f0f0f0; border: none; width: 30px; height: 30px; border-radius: 50%; cursor: pointer;">
                        +
                    </button>
                </div>
                <button onclick="addToCart(${product.id})" class="btn" 
                        style="flex: 1;" ${product.stock === 0 ? 'disabled' : ''}>
                    ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
                <button onclick="toggleWishlist(${product.id})" 
                        style="background: #ff6b6b; color: white; border: none; padding: 0.8rem; border-radius: 5px; cursor: pointer;">
                    ${wishlist.some(item => item.id === product.id) ? '❤️' : '🤍'}
                </button>
            </div>
        </div>
    `;
    
    modalOverlay.className = 'modal-overlay';
    modalOverlay.appendChild(modal);
    document.body.appendChild(modalOverlay);
    
    // Load reviews for this product
    loadProductReviews(productId);
    
    // Close modal when clicking outside
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            modalOverlay.remove();
        }
    });
}

// Handle review form submission
function handleReviewSubmit(event, productId) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const rating = formData.get('rating');
    const comment = formData.get('comment');
    
    submitReview(productId, rating, comment);
}

// Load wishlist
async function loadWishlist() {
    if (!currentUser) {
        wishlist = [];
        return;
    }
    
    try {
        const response = await fetch('/api/wishlist');
        if (response.ok) {
            wishlist = await response.json();
        }
    } catch (error) {
        console.error('Error loading wishlist:', error);
    }
}

// Add to wishlist
async function addToWishlist(productId) {
    if (!currentUser) {
        showAlert('Please login to add items to wishlist', 'error');
        return;
    }
    
    try {
        const response = await fetch('/api/wishlist/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ productId })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            await loadWishlist();
            showAlert('Added to wishlist!', 'success');
            updateWishlistButtons();
        } else {
            showAlert(result.message, 'error');
        }
    } catch (error) {
        console.error('Error adding to wishlist:', error);
        showAlert('Error adding to wishlist', 'error');
    }
}

// Remove from wishlist
async function removeFromWishlist(productId) {
    try {
        const response = await fetch(`/api/wishlist/${productId}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (response.ok) {
            await loadWishlist();
            showAlert('Removed from wishlist', 'success');
            updateWishlistButtons();
        } else {
            showAlert(result.message, 'error');
        }
    } catch (error) {
        console.error('Error removing from wishlist:', error);
        showAlert('Error removing from wishlist', 'error');
    }
}

// Update wishlist button states
function updateWishlistButtons() {
    const wishlistBtns = document.querySelectorAll('.wishlist-btn');
    wishlistBtns.forEach(btn => {
        const productId = parseInt(btn.dataset.productId);
        const isInWishlist = wishlist.some(item => item.id === productId);
        
        if (isInWishlist) {
            btn.innerHTML = '❤️';
            btn.classList.add('in-wishlist');
        } else {
            btn.innerHTML = '🤍';
            btn.classList.remove('in-wishlist');
        }
    });
}

// Generate star rating HTML
function generateStarRating(rating, reviewCount = 0) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    let starsHtml = '';
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
        starsHtml += '⭐';
    }
    
    // Half star
    if (hasHalfStar) {
        starsHtml += '✨';
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
        starsHtml += '☆';
    }
    
    return `
        <div class="product-rating" style="margin: 0.5rem 0; display: flex; align-items: center; gap: 0.5rem;">
            <span class="stars" style="color: #ffc107; font-size: 1rem;">${starsHtml}</span>
            <span class="rating-text" style="color: #666; font-size: 0.9rem;">${rating}/5 (${reviewCount} reviews)</span>
        </div>
    `;
}

// Load and display product reviews
async function loadProductReviews(productId) {
    try {
        const response = await fetch(`/api/products/${productId}/reviews`);
        const reviews = await response.json();
        
        const reviewsContainer = document.getElementById('product-reviews');
        if (!reviewsContainer) return;
        
        if (reviews.length === 0) {
            reviewsContainer.innerHTML = '<p style="text-align: center; color: #666;">No reviews yet. Be the first to review!</p>';
            return;
        }
        
        reviewsContainer.innerHTML = reviews.map(review => `
            <div class="review-item" style="border-bottom: 1px solid #eee; padding: 1rem 0;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                    <strong style="color: #333;">${review.userName}</strong>
                    <span style="color: #ffc107;">${'⭐'.repeat(review.rating)}</span>
                </div>
                <p style="color: #666; margin-bottom: 0.5rem;">${review.comment}</p>
                <small style="color: #999;">${new Date(review.date).toLocaleDateString()}</small>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading reviews:', error);
    }
}

// Submit product review
async function submitReview(productId, rating, comment) {
    if (!currentUser) {
        showAlert('Please login to submit a review', 'error');
        return;
    }
    
    try {
        const response = await fetch(`/api/products/${productId}/reviews`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ rating, comment })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showAlert('Review submitted successfully!', 'success');
            await loadProducts(); // Refresh products to update ratings
            await loadProductReviews(productId);
            
            // Clear review form
            const reviewForm = document.getElementById('review-form');
            if (reviewForm) reviewForm.reset();
        } else {
            showAlert(result.message, 'error');
        }
    } catch (error) {
        console.error('Error submitting review:', error);
        showAlert('Error submitting review', 'error');
    }
}

// Utility functions
function formatPrice(price) {
    return `$${price.toFixed(2)}`;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
