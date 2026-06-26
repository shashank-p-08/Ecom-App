# Frontend-Backend Coordination Issues & Fixes

## Critical Issues Found

### 1. **CRITICAL: Cart/Wishlist Data Structure Mismatch**
**Problem**: Frontend expects flat product details but backend returns nested structure
- Frontend expects: `CartItem { id, product_id, name, price, image, category, quantity }`
- Backend returns: `CartItem { id, product_id, quantity, product: { id, name, price, image, category_id } }`
- Result: Frontend tries to access `item.name`, `item.category` which are `undefined`

**Files Affected**:
- `frontend/context/CartContext.tsx` - refreshCart() and refreshWishlist() methods
- `backend-nestjs/src/modules/cart/cart.service.ts` - getCart() response
- `backend-nestjs/src/modules/wishlist/wishlist.service.ts` - getWishlist() response

**Solution**: Add response mappers in backend services to flatten product data into cart/wishlist items

---

### 2. **Category Data Type Mismatch**
**Problem**: Frontend expects category name string, backend has only category_id
- Frontend expects: `{ category: "Electronics" }`
- Backend has: `{ category_id: 1 }`
- Product entity: `{ category_id: number, categoryRelation: Category }`

**Files Affected**:
- `backend-nestjs/src/modules/products/entities/product.entity.ts`
- `backend-nestjs/src/modules/cart/entities/cart-item.entity.ts`
- `backend-nestjs/src/modules/wishlist/entities/wishlist-item.entity.ts`

**Solution**: Include category relation in product eager loading, add category name to responses

---

### 3. **Missing DTOs for Update Operations**
**Problem**: Missing DTOs for address and payment method updates
- Frontend sends PUT requests to `/addresses/:id` and `/payment-methods/:id`
- Backend has no `UpdateAddressDto` and `UpdatePaymentMethodDto`

**Files Affected**:
- `backend-nestjs/src/modules/addresses/dto/` - missing update-address.dto.ts
- `backend-nestjs/src/modules/payment-methods/dto/` - missing update-payment-method.dto.ts

**Solution**: Create update DTOs for addresses and payment methods

---

### 4. **Profile Endpoint Exposes Password**
**Problem**: Profile endpoint returns user with password field
- `users.service.ts updateProfile()` returns full user object including password

**Files Affected**:
- `backend-nestjs/src/modules/users/users.service.ts`
- `backend-nestjs/src/modules/users/users.controller.ts`

**Solution**: Clean user response to exclude password and sensitive fields

---

### 5. **Order Items Missing Product Details**
**Problem**: Order items might not include product information for display
- Frontend OrderItem type expects: `name, image` for display
- Backend OrderItem entity might not have this data eagerly loaded

**Files Affected**:
- `backend-nestjs/src/modules/orders/entities/order-item.entity.ts`
- `backend-nestjs/src/modules/orders/orders.service.ts`

**Solution**: Add eager loading of product relation to OrderItem, add response mapper

---

### 6. **Inconsistent User Response Wrapper**
**Problem**: Different endpoints return user data with inconsistent structure
- Auth service: `{ access_token, user, token }`
- Users service: just the user object

**Files Affected**:
- `backend-nestjs/src/modules/auth/auth.service.ts`
- `backend-nestjs/src/modules/users/users.service.ts`

**Solution**: Standardize response format and always clean password field

---

### 7. **Cart/Wishlist Response Structure Issues**
**Problem**: Responses need to include all frontend-expected fields
- Need: id, product_id, name, price, image, category, quantity (for cart)
- Need: id, product_id, name, price, image, category (for wishlist)

**Solution**: Create response DTOs that flatten the data structure

---

## Summary of Changes Needed

| Component | Issue | Priority | Status |
|-----------|-------|----------|--------|
| Cart Service | Flatten product details in response | CRITICAL | Pending |
| Wishlist Service | Flatten product details in response | CRITICAL | Pending |
| Product Entity | Include category name in eager loading | CRITICAL | Pending |
| Address DTOs | Create UpdateAddressDto | HIGH | Pending |
| Payment Method DTOs | Create UpdatePaymentMethodDto | HIGH | Pending |
| Users Service | Clean password from responses | HIGH | Pending |
| Order Items | Include product details in response | HIGH | Pending |
| Stripe Routes | Fix routing structure | MEDIUM | Pending |

