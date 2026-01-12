# KithLy PHP Backend API Contract
**Version:** 1.0  
**Date:** 2026-01-08  
**Database:** KithLy (MySQL on localhost:3307)  

---

## Environment Configuration

```env
Database Host: localhost:3307
Database Name: KithLy
Database User: root
Database Password: (empty)
API Base URL: http://localhost/kithly-api/api/
CORS Origin: http://localhost:5173
```

---

## Response Structure

All PHP endpoints MUST return JSON in this format:

```json
{
  "success": true|false,
  "data": {...} | [...],
  "message": "Optional message",
  "collection_token": "Optional - for orders only"
}
```

---

## CORS Headers (Required in ALL PHP files)

```php
<?php
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}
?>
```

---

## Authentication Endpoints

### 1. POST `/login.php`
**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "1",
      "name": "John Doe",
      "email": "user@example.com",
      "phone": "+260123456789",
      "userType": "customer",
      "avatar": "https://..."
    },
    "token": "jwt_token_here"
  },
  "message": "Login successful"
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

---

### 2. POST `/signup.php`
**Request Body:**
```json
{
  "name": "John Doe",
  "email": "user@example.com",
  "password": "password123",
  "phone": "+260123456789",
  "userType": "customer"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "1",
      "name": "John Doe",
      "email": "user@example.com",
      "phone": "+260123456789",
      "userType": "customer",
      "avatar": null
    },
    "token": "jwt_token_here"
  },
  "message": "Registration successful"
}
```

---

### 3. POST `/logout.php`
**Headers:** `Authorization: Bearer {token}`

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### 4. GET `/me.php`
**Headers:** `Authorization: Bearer {token}`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "1",
      "name": "John Doe",
      "email": "user@example.com",
      "phone": "+260123456789",
      "userType": "customer",
      "avatar": "https://..."
    }
  }
}
```

---

## Shop Endpoints

### 5. GET `/shops/list.php`
**Query Params:** None (returns all shops)

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Fresh Produce Market",
      "description": "Locally sourced fruits and vegetables",
      "profilePic": "https://...",
      "coverImg": "https://...",
      "category": "Groceries",
      "location": "Lusaka",
      "isVerified": true,
      "rating": 4.8,
      "dateAdded": "2024-01-15",
      "isFeatured": true,
      "keywords": ["fruits", "vegetables", "organic"],
      "tier": "Select",
      "minOrder": 50
    }
  ]
}
```

---

### 6. GET `/shops/get.php?id={shopId}`
**Query Params:** `id` (shop ID)

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Fresh Produce Market",
    ...
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Shop not found"
}
```

---

### 7. POST `/shops/create.php`
**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "name": "My New Shop",
  "description": "Shop description",
  "category": "Electronics",
  "location": "Lusaka",
  "profilePic": "https://...",
  "coverImg": "https://...",
  ...
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 10,
    "name": "My New Shop",
    ...
  },
  "message": "Shop created successfully"
}
```

---

## Product Endpoints

### 8. GET `/products/list.php?shopId={shopId}`
**Query Params:** `shopId` (optional - filters by shop)

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Fresh Apples",
      "price": 25.50,
      "image": "https://...",
      "category": "Fruits",
      "stock": 100,
      "description": "Crisp red apples",
      "shopId": 1,
      "type": "instant",
      "leadTime": null
    }
  ]
}
```

---

### 9. GET `/products/get.php?id={productId}`
**Query Params:** `id` (product ID)

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Fresh Apples",
    ...
  }
}
```

---

### 10. POST `/products/create.php`
**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "name": "Fresh Bananas",
  "price": 15.00,
  "image": "https://...",
  "category": "Fruits",
  "stock": 50,
  "description": "Yellow bananas",
  "shopId": 1,
  "type": "instant"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 20,
    "name": "Fresh Bananas",
    ...
  },
  "message": "Product created successfully"
}
```

---

### 11. POST `/products/update.php?id={productId}`
**Headers:** `Authorization: Bearer {token}`

**Request Body:** (partial update)
```json
{
  "price": 18.00,
  "stock": 75
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 20,
    "price": 18.00,
    "stock": 75,
    ...
  },
  "message": "Product updated successfully"
}
```

---

### 12. POST `/products/delete.php?id={productId}`
**Headers:** `Authorization: Bearer {token}`

**Success Response (200):**
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

---

## Order Endpoints (CRITICAL FOR FLUTTERWAVE INTEGRATION)

### 13. POST `/orders/create.php` ⚠️ MUST CREATE PENDING ORDER FIRST
**Headers:** `Authorization: Bearer {token}` (optional for guest checkout)

**Request Body:**
```json
{
  "customerName": "John Doe",
  "customerAvatar": "https://...",
  "total": 125.50,
  "itemCount": 3,
  "status": "pending",
  "shopName": "Fresh Produce Market",
  "shopId": 1,
  "message": "Please pack carefully",
  "items": [
    {
      "productId": 1,
      "name": "Fresh Apples",
      "price": 25.50,
      "quantity": 2,
      "image": "https://..."
    }
  ],
  "recipient_phone": "+260123456789",
  "pickupTime": "ASAP"
}
```

**Success Response (201):** ⚠️ MUST RETURN collection_token
```json
{
  "success": true,
  "data": {
    "id": "ORD-20260108-001",
    "customerName": "John Doe",
    "total": 125.50,
    "status": "pending",
    "collectionCode": "ABC123",
    "paidOn": null,
    "collectedOn": null,
    ...
  },
  "collection_token": "ABC123",
  "message": "Order created successfully"
}
```

**Notes:**
- Order is created in `pending` status
- Frontend will redirect to Flutterwave with this order ID
- After payment verification, status changes to `paid`
- QR code is generated from `collection_token`

---

### 14. GET `/orders/list.php`
**Headers:** `Authorization: Bearer {token}`

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "ORD-20260108-001",
      "customerName": "John Doe",
      "status": "paid",
      "total": 125.50,
      ...
    }
  ]
}
```

---

### 15. GET `/orders/get.php?id={orderId}`
**Headers:** `Authorization: Bearer {token}`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "ORD-20260108-001",
    ...
  }
}
```

---

### 16. GET `/orders/get-by-code.php?code={collectionCode}`
**No Auth Required** (used for QR code scanning)

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "ORD-20260108-001",
    "collectionCode": "ABC123",
    "status": "paid",
    ...
  }
}
```

---

### 17. POST `/orders/update.php`
**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "orderId": "ORD-20260108-001",
  "status": "paid",
  "paidOn": "2026-01-08T12:00:00Z"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "ORD-20260108-001",
    "status": "paid",
    ...
  },
  "message": "Order updated successfully"
}
```

---

### 18. POST `/orders/verify.php` (Shop Portal - QR Scan)
**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "orderId": "ORD-20260108-001",
  "verificationMethod": "scan",
  "status": "collected",
  "collectedOn": "2026-01-08T14:00:00Z"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Order verified and marked as collected"
}
```

---

## Payment Endpoints (Flutterwave Integration)

### 19. POST `/payments/initiate.php`
**Request Body:**
```json
{
  "orderId": "ORD-20260108-001",
  "amount": 125.50,
  "currency": "ZMW",
  "customerEmail": "user@example.com",
  "customerName": "John Doe",
  "customerPhone": "+260123456789"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "paymentUrl": "https://checkout.flutterwave.com/...",
    "transactionRef": "FLW-TX-12345"
  },
  "message": "Payment initiated"
}
```

---

### 20. POST `/payments/verify.php`
**Request Body:**
```json
{
  "orderId": "ORD-20260108-001",
  "transactionId": "FLW-TX-12345"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "status": "successful",
    "amount": 125.50,
    "currency": "ZMW"
  },
  "message": "Payment verified successfully"
}
```

**Notes:**
- This endpoint should verify payment with Flutterwave API
- Update order status from `pending` to `paid`
- Set `paidOn` timestamp

---

### 21. POST `/payments/webhook.php` (Flutterwave Callback)
**This is called by Flutterwave servers**

**Request Body:** (Flutterwave payload)
```json
{
  "event": "charge.completed",
  "data": {
    "id": 12345,
    "tx_ref": "ORD-20260108-001",
    "amount": 125.50,
    "status": "successful",
    ...
  }
}
```

**Expected Action:**
- Validate webhook signature
- Update order status to `paid`
- Set `paidOn` timestamp

---

## Database Schema Recommendations

### Users Table
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    user_type ENUM('customer', 'shop') NOT NULL,
    avatar VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Shops Table
```sql
CREATE TABLE shops (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    profile_pic VARCHAR(500),
    cover_img VARCHAR(500),
    category VARCHAR(100),
    location VARCHAR(100),
    is_verified BOOLEAN DEFAULT 0,
    rating DECIMAL(2,1) DEFAULT 0,
    date_added DATE,
    is_featured BOOLEAN DEFAULT 0,
    keywords TEXT,
    tier ENUM('Select', 'Verified', 'Independent', 'Sandbox'),
    min_order DECIMAL(10,2)
);
```

### Products Table
```sql
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    image VARCHAR(500),
    category VARCHAR(100),
    stock INT DEFAULT 0,
    description TEXT,
    shop_id INT,
    type ENUM('instant', 'made_to_order') DEFAULT 'instant',
    lead_time VARCHAR(50),
    FOREIGN KEY (shop_id) REFERENCES shops(id)
);
```

### Orders Table ⚠️ CRITICAL
```sql
CREATE TABLE orders (
    id VARCHAR(50) PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    customer_avatar VARCHAR(500),
    paid_on TIMESTAMP NULL,
    collected_on TIMESTAMP NULL,
    total DECIMAL(10,2) NOT NULL,
    item_count INT NOT NULL,
    status ENUM('pending', 'paid', 'collected') DEFAULT 'pending',
    collection_code VARCHAR(20) UNIQUE NOT NULL,
    shop_name VARCHAR(255),
    shop_id INT,
    message TEXT,
    items JSON,
    verification_method ENUM('scan', 'manual'),
    recipient_phone VARCHAR(20),
    pickup_time VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_id) REFERENCES shops(id)
);
```

---

## Testing Checklist

- [ ] All endpoints return proper CORS headers
- [ ] All responses follow the `{success, data, message}` structure
- [ ] JWT token validation works for protected endpoints
- [ ] Order creation returns `collection_token`
- [ ] Payment verification updates order status correctly
- [ ] QR code lookup by collection code works without auth
- [ ] Guest checkout is supported (no token required for order creation)

---

## Frontend Integration Points

1. **Login Flow:** `authApi.login()` → Store token → Redirect to portal
2. **Shop Listing:** `shopsApi.getAll()` → Display on customer portal
3. **Product Listing:** `productsApi.getAll(shopId)` → Display in shop view
4. **Checkout Flow:**
   - Call `ordersApi.create()` → Get order with `collection_token`
   - Redirect to Flutterwave with order ID
   - After payment: Call `ordersApi.verifyPayment()`
   - Show QR code generated from `collection_token`
5. **Shop Portal QR Scan:** Scan QR → `ordersApi.getByCode()` → `ordersApi.verifyAndCollect()`

---

**End of API Contract**
