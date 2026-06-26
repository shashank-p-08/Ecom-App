# E-Commerce Mobile App

A full-featured e-commerce mobile application built with React Native and Node.js/Express backend.

## Features

### Core Features
- **Product Catalog**: Browse products by categories with search functionality
- **Shopping Cart**: Add, update, and remove items from cart
- **Wishlist**: Save favorite products for later
- **User Authentication**: Secure login and registration with JWT
- **Order Management**: View order history and track orders
- **Payment Processing**: Multiple payment methods (Card, UPI, COD)
- **Address Management**: Save and manage shipping addresses
- **Return/Refund**: Request returns for delivered orders

### Technical Features
- **Real-time Updates**: Cart and wishlist sync across app
- **Secure API**: JWT-based authentication
- **Database**: PostgreSQL with proper relationships
- **Responsive UI**: TailwindCSS for styling
- **Navigation**: Expo Router for navigation

## Tech Stack

### Frontend
- React Native with Expo
- TypeScript
- Expo Router for navigation
- TailwindCSS for styling
- React Context for state management
- @expo/vector-icons for icons

### Backend
- Node.js
- Express.js
- TypeScript
- PostgreSQL
- JWT for authentication
- bcryptjs for password hashing
- dotenv for environment variables

### Payment
- Stripe integration (test mode)
- Payment Intents API
- Multiple payment methods support

## Project Structure

```
Ecom-App/
├── app/                     # React Native app
│   ├── (tabs)/             # Tab navigation screens
│   │   ├── index.tsx       # Home screen
│   │   ├── cart.tsx        # Shopping cart
│   │   ├── orders.tsx      # Order history
│   │   └── profile.tsx     # User profile
│   ├── auth/               # Authentication screens
│   ├── product/            # Product detail screen
│   └── _layout.tsx         # App layout with Stripe provider
├── backend/                # Node.js backend
│   ├── config/             # Database configuration
│   ├── scripts/            # Database scripts
│   ├── server.js           # Main server file
│   └── .env                # Environment variables
├── context/                # React context providers
├── services/               # API service layer
└── data/                   # Static data (if needed)
```

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL
- Expo CLI
- Android Studio / Xcode (for mobile testing)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Ecom-App
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

   

3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

4. **Setup PostgreSQL database**
   - Create a database named `ecommerce`
   - Update `DATABASE_URL` in `backend/.env`

5. **Environment Configuration**
   
   **Backend** - Copy `backend/.env.example` to `backend/.env` and update:
   ```bash
   cd backend
   cp .env.example .env
   ```
   
   Edit `backend/.env`:
   ```env
   DATABASE_URL=postgresql://username:password@localhost:5432/ecommerce
   PORT=5000
   NODE_ENV=development
   # Generate a strong secret: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   JWT_SECRET=your-super-secret-jwt-key-change-this
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
   STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
   ```
   
   **Frontend** - Copy `frontend/.env.example` to `frontend/.env` and update:
   ```bash
   cd frontend
   cp .env.example .env
   ```
   
   Edit `frontend/.env`:
   ```env
   # For physical device: use your computer's local IP (find with ipconfig/ifconfig)
   # For emulator: use localhost
   EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_IP:5000/api
   EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
   EXPO_PUBLIC_ENV=development
   ```

6. **Initialize database**
   ```bash
   cd backend
   # Initialize database tables
   npm run init-db
   
   # Optional: Add inventory management columns (if not already present)
   node scripts/add-inventory.js
   ```

7. **Start the backend server**
   ```bash
   cd backend
   npm start
   ```

8. **Start the frontend**
   ```bash
   # In root directory
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `GET /api/products/category/:category` - Get products by category
- `GET /api/categories` - Get all categories

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:id` - Update cart item quantity
- `DELETE /api/cart/:id` - Remove item from cart

### Wishlist
- `GET /api/wishlist` - Get user's wishlist
- `POST /api/wishlist` - Add item to wishlist
- `DELETE /api/wishlist/:id` - Remove item from wishlist

### Orders
- `GET /api/orders` - Get user's orders
- `POST /api/orders` - Create new order
- `DELETE /api/orders/:id` - Cancel order

### Addresses
- `GET /api/addresses` - Get user's addresses
- `POST /api/addresses` - Add new address
- `PUT /api/addresses/:id` - Update address
- `DELETE /api/addresses/:id` - Delete address

### Payment Methods
- `GET /api/payment-methods` - Get user's payment methods
- `POST /api/payment-methods` - Add payment method
- `DELETE /api/payment-methods/:id` - Delete payment method

### Returns
- `GET /api/returns` - Get user's returns
- `POST /api/returns` - Request return

### Stripe Payment
- `GET /api/stripe/config` - Get Stripe publishable key
- `POST /api/create-payment-intent` - Create payment intent
- `POST /api/confirm-payment` - Confirm payment
- `POST /api/charge-card` - Direct card charge (test mode)

## Database Schema

### Tables
- `users` - User information
- `categories` - Product categories
- `products` - Product information
- `cart` - Shopping cart items
- `wishlist` - Wishlist items
- `orders` - Order information
- `order_items` - Items in each order
- `addresses` - User addresses
- `payment_methods` - User payment methods
- `returns` - Return requests

## Key Components

### Context Providers
- `CartContext` - Manages cart, wishlist, and orders state
- `AuthContext` - Manages user authentication state

### API Services
- `services/api.ts` - Centralized API layer with authentication
- Modular API exports for different features

### UI Components
- Tab-based navigation
- Modal-based forms
- Loading states and error handling
- Responsive design with TailwindCSS

## Development Notes

### State Management
- React Context is used for global state
- Local state for component-specific data
- API calls update context state automatically

### Authentication
- JWT tokens stored in AsyncStorage
- Automatic token refresh
- Protected routes with authentication checks

### Payment Flow
1. User selects items and proceeds to checkout
2. Shipping address and payment method selection
3. Payment intent created with Stripe
4. Payment confirmed and order created
5. Cart cleared and order updated

### Error Handling
- Global error handling in API layer
- User-friendly error messages
- Loading states for better UX

## Testing

### Manual Testing
1. Test user registration and login
2. Add items to cart and wishlist
3. Place an order with different payment methods
4. Test order cancellation and returns
5. Verify address and payment method management

### API Testing
Use Postman or similar tool to test API endpoints with proper authentication headers.

## Deployment

### Backend
- Deploy to Vercel, Heroku, or similar platform
- Set environment variables
- Ensure PostgreSQL database is accessible

### Frontend
- Build with Expo EAS Build
- Deploy to app stores
- Configure production API URL

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please create an issue in the repository.
