# Frontend Integration Guide

## How Frontend Receives Data After Backend Fixes

### CartContext.tsx Data Transformation

The frontend's `CartContext.tsx` has this transformation logic:

```typescript
const refreshCart = async () => {
  const data = await cartAPI.get();
  const formattedCart: CartItem[] = data.map((item: any) => ({
    id: item.id,
    product_id: item.product_id,
    name: item.name,           // ✅ NOW PROVIDED BY BACKEND
    price: parseFloat(item.price), // ✅ NOW PROVIDED BY BACKEND
    image: item.image,         // ✅ NOW PROVIDED BY BACKEND
    category: item.category,   // ✅ NOW PROVIDED BY BACKEND
    quantity: item.quantity,
  }));
  setCart(formattedCart);
};
```

### Backend Response Structure (NEW)

After our fixes, backend returns:
```json
{
  "id": 1,
  "product_id": 123,
  "name": "Laptop",
  "price": 45999,
  "image": "https://...",
  "category": "Electronics",
  "quantity": 2
}
```

### Data Flow Visualization

```
Frontend → API Request
    ↓
Backend → Query Cart Items
    ↓
    Include Relations: [product, product.categoryRelation]
    ↓
    Map to CartItemResponseDto (flattens product data)
    ↓
Backend → API Response
    ↓
Frontend → CartContext transformation
    ↓
Frontend → Display Cart (WITH product details!)
```

---

## Frontend Components That Benefit

### 1. **Cart Display** (cart.tsx)
Components that show cart items:
- `CartItemCard` - Shows product name, price, image ✅ NOW WORKS
- `OrderSummaryCard` - Shows total with product counts ✅ NOW WORKS

### 2. **Wishlist Display** (wishlist.tsx)
Similar structure uses `WishlistItem` interface:
```typescript
interface WishlistItem {
  id: number;
  product_id: number;
  name: string;        // ✅ NOW PROVIDED
  price: number;       // ✅ NOW PROVIDED
  image: string;       // ✅ NOW PROVIDED
  category: string;    // ✅ NOW PROVIDED
}
```

### 3. **Order Display** (orders.tsx)
Order items now include product details:
```typescript
interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  price: number;
  name: string;        // ✅ NOW PROVIDED
  image: string;       // ✅ NOW PROVIDED
}
```

---

## Frontend Behavior Changes

### ✅ **BEFORE**: Product details missing
```
Cart Screen:
- [Product ID: 123] - Shows ID only
- Price: undefined
- Image: broken image icon
- Category: undefined
```

### ✅ **AFTER**: Complete product information
```
Cart Screen:
- [Laptop] - Shows actual name
- Price: ₹45,999
- Image: Display proper product image
- Category: Electronics
```

---

## No Frontend Code Changes Needed!

The frontend code is already structured to accept this data. No modifications required:
- ✅ API service (`api.ts`) already sends correct payloads
- ✅ CartContext mapping works with new response structure
- ✅ Components already use name, price, image, category fields
- ✅ No type definition changes needed

---

## API Response Examples

### GET /api/cart
**Response (200 OK)**:
```json
[
  {
    "id": 1,
    "product_id": 86,
    "name": "Gaming Headset Pro",
    "price": 3499,
    "image": "https://example.com/gaming-headset.jpg",
    "category": "Electronics",
    "quantity": 1
  },
  {
    "id": 2,
    "product_id": 87,
    "name": "USB-C Cable",
    "price": 299,
    "image": "https://example.com/usb-cable.jpg",
    "category": "Accessories",
    "quantity": 3
  }
]
```

### POST /api/cart
**Request**:
```json
{
  "product_id": 86,
  "quantity": 1
}
```

**Response (201 Created)**:
```json
{
  "id": 1,
  "product_id": 86,
  "name": "Gaming Headset Pro",
  "price": 3499,
  "image": "https://example.com/gaming-headset.jpg",
  "category": "Electronics",
  "quantity": 1
}
```

### GET /api/wishlist
**Response (200 OK)**:
```json
[
  {
    "id": 1,
    "product_id": 89,
    "name": "Premium Earbuds",
    "price": 5999,
    "image": "https://example.com/earbuds.jpg",
    "category": "Audio"
  }
]
```

### GET /api/orders
**Response (200 OK)**:
```json
[
  {
    "id": 1,
    "user_id": 1,
    "total": 49297,
    "status": "Processing",
    "shipping_address": "123 Main St...",
    "payment_method": "card",
    "created_at": "2026-10-06T12:00:00Z",
    "items": [
      {
        "id": 1,
        "product_id": 86,
        "quantity": 1,
        "price": 3499,
        "name": "Gaming Headset Pro",
        "image": "https://example.com/gaming-headset.jpg"
      },
      {
        "id": 2,
        "product_id": 87,
        "quantity": 3,
        "price": 299,
        "name": "USB-C Cable",
        "image": "https://example.com/usb-cable.jpg"
      }
    ]
  }
]
```

### GET /api/profile
**Response (200 OK)**:
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "created_at": "2026-01-01T00:00:00Z"
}
```
✅ **No password field!**

---

## Testing from Frontend

### Curl commands for manual testing:

```bash
# Get cart items (requires auth token)
curl -X GET http://192.168.1.10:5000/api/cart \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get wishlist items
curl -X GET http://192.168.1.10:5000/api/wishlist \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get orders
curl -X GET http://192.168.1.10:5000/api/orders \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get profile
curl -X GET http://192.168.1.10:5000/api/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Frontend Context State After Fix

When user loads the app and cart has items:

```typescript
cart = [
  {
    id: 1,
    product_id: 86,
    name: "Gaming Headset Pro",      // ✅ WORKS NOW
    price: 3499,                      // ✅ WORKS NOW
    image: "https://...",             // ✅ WORKS NOW
    category: "Electronics",          // ✅ WORKS NOW
    quantity: 1
  }
]

wishlist = [
  {
    id: 1,
    product_id: 89,
    name: "Premium Earbuds",          // ✅ WORKS NOW
    price: 5999,                      // ✅ WORKS NOW
    image: "https://...",             // ✅ WORKS NOW
    category: "Audio"                 // ✅ WORKS NOW
  }
]

orders = [
  {
    id: 1,
    user_id: 1,
    total: 49297,
    status: "Processing",
    items: [
      {
        id: 1,
        product_id: 86,
        name: "Gaming Headset Pro",   // ✅ WORKS NOW
        image: "https://...",         // ✅ WORKS NOW
        quantity: 1,
        price: 3499
      }
    ]
  }
]
```

---

## UI Rendering Impact

### Before Fix ❌
```
Shopping Cart
- Item ID: undefined
  Price: NaN
  Quantity: 1
  [Broken Image]
```

### After Fix ✅
```
Shopping Cart  
- Gaming Headset Pro
  ₹3,499 per item
  Quantity: 1
  [Product Image Display]
  Category: Electronics
```

---

## Remaining Frontend Validations

The frontend should verify:
1. ✅ Product name displays correctly
2. ✅ Price formats as currency (₹ symbol)
3. ✅ Images load from URLs
4. ✅ Categories display if shown
5. ✅ Cart total calculations work
6. ✅ Wishlist items show properly
7. ✅ Order history displays complete items

All of these should now work without frontend code changes!

