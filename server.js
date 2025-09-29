const express = require('express');
const path = require('path');
const session = require('express-session');
const bodyParser = require('body-parser');
const {
    getProducts,
    getProduct,
    listUsers,
    findUserByEmail,
    findUserByEmailAndPassword,
    findUserById,
    createUser,
    getReviews: dbGetReviews,
    addReview: dbAddReview,
    getWishlistProducts,
    addToWishlist,
    removeFromWishlist,
    createOrder,
    getOrdersByUser,
    updateOrderStatus,
    getAllOrders,
    addProduct,
    updateProductDb,
    deleteProduct
} = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration
app.use(session({
    secret: 'vegetables-ecommerce-secret',
    resave: false,
    saveUninitialized: true,
    cookie: { 
        secure: false,
        httpOnly: false,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Products are stored in the SQLite database (see db.js)

// Users are stored in the SQLite database (see db.js)

// Reviews, orders, and wishlists are stored in the SQLite database (see db.js)

// Routes

// Home page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Products page
app.get('/products', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'products.html'));
});

// Cart page
app.get('/cart', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'cart.html'));
});

// Checkout page
app.get('/checkout', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'checkout.html'));
});

// Login page
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

// Register page
app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'register.html'));
});

// Dashboard page
app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'dashboard.html'));
});

// Admin login page
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'admin-login.html'));
});

// Admin dashboard page
app.get('/admin/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'admin-dashboard.html'));
});

// Middleware to check if user is admin
function requireAdmin(req, res, next) {
    console.log('Admin check - Session user:', req.session.user); // Debug log
    
    if (!req.session.user) {
        console.log('Admin check failed: No user in session');
        return res.status(403).json({ message: 'Admin access required - Please login first' });
    }
    
    if (req.session.user.role !== 'admin') {
        console.log('Admin check failed: User role is', req.session.user.role, 'but admin required');
        return res.status(403).json({ message: 'Admin access required - Admin privileges needed' });
    }
    
    console.log('Admin check passed for:', req.session.user.email);
    next();
}

// API Routes

// Get all products
app.get('/api/products', (req, res) => {
    res.json(getProducts());
});

// Get single product
app.get('/api/products/:id', (req, res) => {
    const product = getProduct(parseInt(req.params.id));
    if (!product) {
        return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
});

// Add to cart
app.post('/api/cart/add', (req, res) => {
    if (!req.session.cart) {
        req.session.cart = [];
    }
    
    const { productId, quantity } = req.body;
    const product = getProduct(parseInt(productId));
    
    if (!product) {
        return res.status(404).json({ message: 'Product not found' });
    }
    
    const existingItem = req.session.cart.find(item => item.productId === parseInt(productId));
    
    if (existingItem) {
        existingItem.quantity += parseInt(quantity);
    } else {
        req.session.cart.push({
            productId: parseInt(productId),
            quantity: parseInt(quantity),
            price: product.price,
            name: product.name,
            image: product.image
        });
    }
    
    res.json({ message: 'Product added to cart', cart: req.session.cart });
});

// Get cart
app.get('/api/cart', (req, res) => {
    res.json(req.session.cart || []);
});

// Update cart item
app.put('/api/cart/:productId', (req, res) => {
    if (!req.session.cart) {
        return res.status(404).json({ message: 'Cart is empty' });
    }
    
    const { quantity } = req.body;
    const item = req.session.cart.find(item => item.productId === parseInt(req.params.productId));
    
    if (!item) {
        return res.status(404).json({ message: 'Item not found in cart' });
    }
    
    if (quantity <= 0) {
        req.session.cart = req.session.cart.filter(item => item.productId !== parseInt(req.params.productId));
    } else {
        item.quantity = parseInt(quantity);
    }
    
    res.json({ message: 'Cart updated', cart: req.session.cart });
});

// Remove from cart
app.delete('/api/cart/:productId', (req, res) => {
    if (!req.session.cart) {
        return res.status(404).json({ message: 'Cart is empty' });
    }
    
    req.session.cart = req.session.cart.filter(item => item.productId !== parseInt(req.params.productId));
    res.json({ message: 'Item removed from cart', cart: req.session.cart });
});

// User registration
app.post('/api/register', (req, res) => {
    const { email, password, fullName } = req.body;

    const existingUser = findUserByEmail(email);
    if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
    }

    try {
        const created = createUser(email, password, fullName);
        req.session.user = created;
        res.json({ message: 'User registered successfully', user: req.session.user });
    } catch (e) {
        res.status(500).json({ message: 'Failed to register user' });
    }
});

// User login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    const user = findUserByEmailAndPassword(email, password);
    if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }

    req.session.user = {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role || 'customer'
    };

    res.json({ message: 'Login successful', user: req.session.user });
});

// User logout
app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logged out successfully' });
});

// Get current user
app.get('/api/user', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ message: 'Not authenticated' });
    }
    res.json(req.session.user);
});

// Debug route to check all users (REMOVE IN PRODUCTION)
app.get('/api/debug/users', (req, res) => {
    res.json(listUsers());
});

// Admin verification route
app.get('/api/admin/verify', (req, res) => {
    console.log('Admin verification check - Session:', req.session.user);
    
    if (!req.session.user) {
        return res.status(401).json({ 
            message: 'Not logged in',
            authenticated: false,
            isAdmin: false
        });
    }
    
    const isAdmin = req.session.user.role === 'admin';
    res.json({
        authenticated: true,
        isAdmin: isAdmin,
        user: req.session.user,
        message: isAdmin ? 'Admin access confirmed' : 'Regular user - not admin'
    });
});

// Get reviews for a product
app.get('/api/products/:id/reviews', (req, res) => {
    const productId = parseInt(req.params.id);
    res.json(dbGetReviews(productId));
});

// Add a review
app.post('/api/products/:id/reviews', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ message: 'Please login to add a review' });
    }
    const productId = parseInt(req.params.id);
    const { rating, comment } = req.body;
    dbAddReview(productId, req.session.user.id, req.session.user.fullName, parseInt(rating), comment);
    res.json({ message: 'Review added successfully' });
});

// Wishlist endpoints
app.get('/api/wishlist', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ message: 'Please login to view wishlist' });
    }
    res.json(getWishlistProducts(req.session.user.id));
});

app.post('/api/wishlist/add', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ message: 'Please login to add to wishlist' });
    }
    const { productId } = req.body;
    addToWishlist(req.session.user.id, parseInt(productId));
    res.json({ message: 'Product added to wishlist' });
});

app.delete('/api/wishlist/:productId', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ message: 'Please login to remove from wishlist' });
    }
    const productId = parseInt(req.params.productId);
    removeFromWishlist(req.session.user.id, productId);
    res.json({ message: 'Product removed from wishlist' });
});

// Get user orders
app.get('/api/orders', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ message: 'Please login to view orders' });
    }
    res.json(getOrdersByUser(req.session.user.id));
});

// ADMIN API ENDPOINTS

// Get admin dashboard statistics
app.get('/api/admin/stats', requireAdmin, (req, res) => {
    const allOrders = getAllOrders();
    const totalOrders = allOrders.length;
    const totalRevenue = allOrders.reduce((sum, order) => sum + order.total, 0);
    const customers = listUsers().filter(user => user.role !== 'admin');
    const totalUsers = customers.length;
    const allProducts = getProducts();
    const totalProducts = allProducts.length;
    const lowStockProducts = allProducts.filter(product => product.stock < 10).length;
    const pendingOrders = allOrders.filter(order => order.status === 'pending').length;
    
    res.json({
        totalOrders,
        totalRevenue: totalRevenue.toFixed(2),
        totalUsers,
        totalProducts,
        lowStockProducts,
        pendingOrders,
        recentOrders: allOrders.slice(0, 5)
    });
});

// Get all users (admin only)
app.get('/api/admin/users', requireAdmin, (req, res) => {
    const customerUsers = listUsers().filter(user => user.role !== 'admin');
    res.json(customerUsers);
});

// Get all orders (admin only)
app.get('/api/admin/orders', requireAdmin, (req, res) => {
    const allOrders = getAllOrders();
    const withUsers = allOrders.map(order => {
        const user = findUserById(order.userId);
        return {
            ...order,
            userEmail: user ? user.email : 'Unknown',
            userName: user ? user.fullName : 'Unknown'
        };
    });
    res.json(withUsers);
});

// Update order status (admin only)
app.put('/api/admin/orders/:orderId/status', requireAdmin, (req, res) => {
    const { orderId } = req.params;
    const { status } = req.body;
    
    updateOrderStatus(orderId, status);
    const updated = getAllOrders().find(o => o.id === orderId);
    if (!updated) {
        return res.status(404).json({ message: 'Order not found' });
    }
    res.json({ message: 'Order status updated successfully', order: updated });
});

// Add new product (admin only)
app.post('/api/admin/products', requireAdmin, (req, res) => {
    const { name, price, description, category, stock, image } = req.body;
    const product = addProduct({ name, price, description, category, stock, image });
    res.json({ message: 'Product added successfully', product });
});

// Update product (admin only)
app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const productId = parseInt(req.params.id);
    const { name, price, description, category, stock, image } = req.body;
    const updated = updateProductDb(productId, { name, price, description, category, stock, image });
    if (!updated) {
        return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product updated successfully', product: updated });
});

// Delete product (admin only)
app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const productId = parseInt(req.params.id);
    const existing = getProduct(productId);
    if (!existing) {
        return res.status(404).json({ message: 'Product not found' });
    }
    deleteProduct(productId);
    res.json({ message: 'Product deleted successfully' });
});

// Get sales analytics (admin only)
app.get('/api/admin/analytics', requireAdmin, (req, res) => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
    
    const allOrders = getAllOrders();
    const recentOrders = allOrders.filter(order => new Date(order.createdAt) >= thirtyDaysAgo);

    // Sales by day (last 7 days)
    const salesByDay = {};
    for (let i = 6; i >= 0; i--) {
        const date = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
        const dateStr = date.toISOString().split('T')[0];
        salesByDay[dateStr] = 0;
    }
    
    recentOrders.forEach(order => {
        if (new Date(order.createdAt) >= new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000))) {
            const dateStr = new Date(order.createdAt).toISOString().split('T')[0];
            if (salesByDay[dateStr] !== undefined) {
                salesByDay[dateStr] += order.total;
            }
        }
    });
    
    // Top selling products
    const productSales = {};
    allOrders.forEach(order => {
        order.items.forEach(item => {
            if (!productSales[item.name]) {
                productSales[item.name] = { name: item.name, quantity: 0, revenue: 0 };
            }
            productSales[item.name].quantity += item.quantity;
            productSales[item.name].revenue += item.price * item.quantity;
        });
    });
    
    const topProducts = Object.values(productSales)
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);
    
    const totalRevenue = allOrders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = allOrders.length;
    const averageOrderValue = totalOrders ? (totalRevenue / totalOrders) : 0;

    res.json({
        salesByDay,
        topProducts,
        totalRevenue,
        totalOrders,
        averageOrderValue
    });
});

// Process order
app.post('/api/orders', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ message: 'Please login to place an order' });
    }
    
    if (!req.session.cart || req.session.cart.length === 0) {
        return res.status(400).json({ message: 'Cart is empty' });
    }
    
    const { shippingAddress, paymentMethod } = req.body;
    const order = {
        id: Math.random().toString(36).substr(2, 9),
        userId: req.session.user.id,
        itemsJson: JSON.stringify(req.session.cart),
        shippingAddressJson: JSON.stringify(shippingAddress),
        paymentMethod,
        total: req.session.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    
    createOrder(order);
    req.session.cart = [];
    
    const saved = getAllOrders().find(o => o.id === order.id);
    res.json({ message: 'Order placed successfully', order: saved });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});