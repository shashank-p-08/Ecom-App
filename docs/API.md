# API Documentation

## Base URL
`http://localhost:5000/api`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Response Format

All responses follow this format:
```json
{
  "success": true,
  "data": {},
  "error": null
}
```

Error responses:
```json
{
  "success": false,
  "data": null,
  "error": "Error message"
}
```

## Endpoints

### Authentication

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "token": "jwt-token-here",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### Products

#### Get All Products
```http
GET /products
```

Query Parameters:
- `category` (optional) - Filter by category
- `search` (optional) - Search products by name

#### Get Product by ID
```http
GET /products/:id
```

#### Get Categories
```http
GET /categories
```

### Cart (Requires Authentication)

#### Get Cart Items
```http
GET /cart
Authorization: Bearer <token>
```

#### Add Item to Cart
```http
POST /cart
Authorization: Bearer <token>
Content-Type: application/json

{
  "product_id": 1,
  "quantity": 2
}
```

#### Update Cart Item Quantity
```http
PUT /cart/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 3
}
```

#### Remove Item from Cart
```http
DELETE /cart/:id
Authorization: Bearer <token>
```

#### Clear Cart
```http
DELETE /cart
Authorization: Bearer <token>
```

### Wishlist (Requires Authentication)

#### Get Wishlist
```http
GET /wishlist
Authorization: Bearer <token>
```

#### Add to Wishlist
```http
POST /wishlist
Authorization: Bearer <token>
Content-Type: application/json

{
  "product_id": 1
}
```

#### Remove from Wishlist
```http
DELETE /wishlist/:id
Authorization: Bearer <token>
```

### Orders (Requires Authentication)

#### Get User Orders
```http
GET /orders
Authorization: Bearer <token>
```

#### Create Order
```http
POST /orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    {
      "product_id": 1,
      "quantity": 2,
      "price": 99.99
    }
  ],
  "total": 199.98,
  "shipping_address": "123 Main St, City, State",
  "payment_method": "card"
}
```

#### Cancel Order
```http
DELETE /orders/:id
Authorization: Bearer <token>
```

### Addresses (Requires Authentication)

#### Get Addresses
```http
GET /addresses
Authorization: Bearer <token>
```

#### Add Address
```http
POST /addresses
Authorization: Bearer <token>
Content-Type: application/json

{
  "label": "Home",
  "address": "123 Main St, City, State",
  "is_default": true
}
```

#### Update Address
```http
PUT /addresses/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "label": "Work",
  "address": "456 Office Ave, City, State",
  "is_default": false
}
```

#### Delete Address
```http
DELETE /addresses/:id
Authorization: Bearer <token>
```

### Payment Methods (Requires Authentication)

#### Get Payment Methods
```http
GET /payment-methods
Authorization: Bearer <token>
```

#### Add Payment Method
```http
POST /payment-methods
Authorization: Bearer <token>
Content-Type: application/json

{
  "type": "card",
  "brand": "visa",
  "last4": "4242",
  "is_default": true
}
```

#### Delete Payment Method
```http
DELETE /payment-methods/:id
Authorization: Bearer <token>
```

### Returns (Requires Authentication)

#### Get Returns
```http
GET /returns
Authorization: Bearer <token>
```

#### Request Return
```http
POST /returns
Authorization: Bearer <token>
Content-Type: application/json

{
  "order_id": 1,
  "reason": "Product damaged",
  "item_ids": [1, 2]
}
```

### Stripe Payment

#### Get Stripe Config
```http
GET /stripe/config
```

Response:
```json
{
  "publishableKey": "pk_test_..."
}
```

#### Create Payment Intent
```http
POST /create-payment-intent
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 1998,
  "currency": "inr"
}
```

#### Confirm Payment
```http
POST /confirm-payment
Authorization: Bearer <token>
Content-Type: application/json

{
  "payment_intent_id": "pi_...",
  "payment_method_id": "pm_..."
}
```

#### Charge Card (Test Mode)
```http
POST /charge-card
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 1998,
  "testToken": "tok_visa",
  "shippingAddress": "123 Main St, City, State"
}
```

## Error Codes

- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

API endpoints are rate-limited to prevent abuse:
- 100 requests per minute per IP
- 1000 requests per hour per authenticated user

## Testing

Use the provided test credentials:
- Email: `test@example.com`
- Password: `password123`

Or create a new account using the register endpoint.
