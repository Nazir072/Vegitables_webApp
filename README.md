# Fresh Vegetables E-commerce Website

A modern, responsive e-commerce website for selling fresh vegetables built with HTML, CSS, JavaScript, and Node.js.

## Features

- **Responsive Design**: Mobile-friendly interface that works on all devices
- **Product Catalog**: Browse fresh vegetables with categories and search functionality
- **Shopping Cart**: Add, remove, and update quantities of products
- **User Authentication**: Register, login, and user session management
- **Checkout System**: Complete order processing with shipping and payment info
- **Modern UI**: Clean, user-friendly interface with smooth animations
- **⭐ Product Reviews & Ratings**: Users can rate and review products
- **❤️ Wishlist Functionality**: Save favorite products for later
- **📦 Order History**: Track all your past orders in user dashboard
- **📊 Inventory Management**: Real-time stock tracking with low stock alerts
- **🔍 Product Details Modal**: Detailed product view with reviews and ratings
- **👤 User Dashboard**: Complete account management with order history and wishlist
- **🛡️ Admin Panel**: Complete administrative interface with full management capabilities
- **📈 Sales Analytics**: Real-time charts and statistics for business insights
- **🔧 Product Management**: Add, edit, delete, and manage product inventory
- **📋 Order Management**: View, track, and update order statuses
- **👥 Customer Management**: View and manage customer accounts

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Database**: SQLite (better-sqlite3)
- **Session Management**: Express-session
- **Styling**: Custom CSS with responsive design
- **Icons**: Emoji icons for visual appeal

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm (Node Package Manager)

### Installation

1. Clone or download this repository
2. Navigate to the project directory:
   ```bash
   cd Vegitables_webApp
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the server:
   ```bash
   npm start
   ```
   
   For development (with auto-restart):
   ```bash
   npm run dev
   ```

5. Open your browser and go to:
   ```
   http://localhost:5000
   ```

### Admin Access

To access the admin panel:

1. Go to: `http://localhost:5000/admin`
2. Use the demo admin credentials:
   - **Email**: admin@freshvegetables.com
   - **Password**: admin123
3. Access the full admin dashboard with:
   - Product management (add, edit, delete)
   - Order management and status updates
   - Customer management
   - Sales analytics with charts
   - Real-time statistics

## Project Structure

```
Vegitables_webApp/
│
├── public/                   # Static files
│   ├── css/
│   │   └── style.css        # Main stylesheet
│   ├── js/
│   │   └── main.js          # Frontend JavaScript
│   └── images/              # Image assets (put product images here)
│       └── default.svg      # Fallback image placeholder
│
├── views/                   # HTML templates
│   ├── index.html          # Home page
│   ├── products.html       # Products page
│   ├── cart.html           # Shopping cart
│   ├── checkout.html       # Checkout page (Bangladesh divisions)
│   ├── login.html          # User login
│   ├── register.html       # User registration
│   ├── dashboard.html      # User dashboard
│   ├── admin-login.html    # Admin login
│   └── admin-dashboard.html# Admin panel
│
├── data/                    # SQLite data directory (auto-created)
│   └── app.db               # SQLite database file
├── db.js                    # Database initialization and helpers (SQLite)
├── server.js                # Main server file
├── package.json             # Project dependencies and scripts
└── README.md                # Project documentation
```

## Database (SQLite)

- Storage engine: SQLite (file-based) using better-sqlite3 (no external service required)
- Database file: data/app.db (created automatically on first run)
- Seeding: On first start, the database seeds sample products and an admin user (admin@freshvegetables.com / admin123)
- Reset database: Stop the server and delete data/app.db; it will be recreated and re-seeded on next start
- Windows note: better-sqlite3 ships prebuilt binaries; if you encounter build errors, ensure Node.js is up to date and try again

## Available Products

The website comes pre-loaded with sample vegetables:

- Fresh Tomatoes - $2.99
- Organic Carrots - $1.99
- Fresh Spinach - $3.49
- Bell Peppers - $4.99
- Fresh Broccoli - $2.79
- Organic Potatoes - $1.49

## Usage

### Shopping Flow

1. **Browse Products**: Visit the Products page to see all available vegetables
2. **Add to Cart**: Select quantity and add items to your shopping cart
3. **View Cart**: Review items in your cart, update quantities, or remove items
4. **Login/Register**: Create an account or login to proceed with checkout
5. **Checkout**: Enter shipping and payment information to complete your order

### User Authentication

- Register for a new account with your name, email, and password
- Login with your credentials to access the full shopping experience
- User sessions are maintained across browser refreshes

### Features

- **Search & Filter**: Find specific vegetables using the search bar
- **Category Filtering**: Browse by vegetable categories
- **Price Sorting**: Sort products by price (low to high, high to low)
- **Responsive Cart**: Add/remove items with real-time updates
- **Order Summary**: Review your order before completing checkout

## Development

### Adding New Products

To add new products, modify the `products` array in `server.js`:

```javascript
const products = [
    {
        id: 7,
        name: 'New Vegetable',
        price: 3.99,
        image: 'vegetable.jpg',
        description: 'Description of the vegetable',
        category: 'category-name',
        stock: 20
    }
];
```

### Customization

- **Styling**: Modify `public/css/style.css` to change the appearance
- **Functionality**: Update `public/js/main.js` for frontend behavior
- **Server Logic**: Modify `server.js` for backend functionality

## API Endpoints

### Products & Reviews
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `GET /api/products/:id/reviews` - Get product reviews
- `POST /api/products/:id/reviews` - Add product review

### Shopping Cart
- `POST /api/cart/add` - Add item to cart
- `GET /api/cart` - Get cart items
- `PUT /api/cart/:productId` - Update cart item
- `DELETE /api/cart/:productId` - Remove cart item

### User Management
- `POST /api/register` - Register user
- `POST /api/login` - Login user
- `POST /api/logout` - Logout user
- `GET /api/user` - Get current user

### Wishlist
- `GET /api/wishlist` - Get user wishlist
- `POST /api/wishlist/add` - Add item to wishlist
- `DELETE /api/wishlist/:productId` - Remove from wishlist

### Orders
- `GET /api/orders` - Get user order history
- `POST /api/orders` - Place new order

### Admin Panel (Admin Only)
- `GET /api/admin/stats` - Get dashboard statistics
- `GET /api/admin/users` - Get all customers
- `GET /api/admin/orders` - Get all orders
- `PUT /api/admin/orders/:id/status` - Update order status
- `POST /api/admin/products` - Add new product
- `PUT /api/admin/products/:id` - Update product
- `DELETE /api/admin/products/:id` - Delete product
- `GET /api/admin/analytics` - Get sales analytics

## Recent Updates

- Product and cart cards now display real images from public/images with an automatic fallback to public/images/default.svg
- Checkout “Country” selector updated to Bangladesh divisions: Dhaka, Chattogram, Khulna, Rajshahi, Barishal, Sylhet, Rangpur, Mymensingh
- Project now includes a local SQLite database (data/app.db) initialized via db.js

## Future Enhancements

- Cloud/production database option (PostgreSQL/MySQL) with an ORM (Prisma/Sequelize)
- Payment gateway integration (Stripe, PayPal)
- Email/SMS notifications and order status updates
- Shipping and tracking integrations
- Image uploads with CDN optimization and admin media management
- Internationalization (multi-language) and localization options
- Role-based permissions, audit logs, and improved security hardening
- Automated testing (unit/integration) and CI/CD pipeline

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

If you encounter any issues or have questions, please create an issue in the repository or contact the development team.

---

**Happy Shopping! 🥬🥕🥦**