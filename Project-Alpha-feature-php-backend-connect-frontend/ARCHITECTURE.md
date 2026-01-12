# KithLy Full-Stack Architecture Overview
**Integration Complete: React ↔ PHP/MySQL**

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    USER'S BROWSER                           │
│  📱 http://localhost:5173 (React Dev Server)                │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ HTTP Requests
                           │ (fetch API)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│              REACT FRONTEND (TypeScript)                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Components Layer                                    │   │
│  │  - LoginPage, CustomerDashboard, CheckoutPage       │   │
│  │  - ShopView, OrderSuccessPage, ShopPortal           │   │
│  └──────────────────────────────────────────────────────┘   │
│                           │                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Services Layer (API Abstraction)                   │   │
│  │  📁 src/services/api/                               │   │
│  │                                                      │   │
│  │  • authApi.ts    ──► Login, Register, JWT mgmt      │   │
│  │  • shopsApi.ts   ──► Shop CRUD operations          │   │
│  │  • productsApi.ts ──► Product listings, creation   │   │
│  │  • ordersApi.ts  ──► Order flow, QR codes          │   │
│  │  • httpClient.ts ──► HTTP wrapper + auth headers   │   │
│  └──────────────────────────────────────────────────────┘   │
│                           │                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Configuration                                       │   │
│  │  📄 api.config.ts                                    │   │
│  │  Base URL: http://localhost/kithly-api/api          │   │
│  │  Mode: 'live' (or 'mock' for testing)               │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ CORS-enabled HTTP
                           │ JSON payloads
                           │ Authorization: Bearer {JWT}
                           ▼
┌─────────────────────────────────────────────────────────────┐
│               PHP BACKEND (XAMPP)                           │
│  🌐 http://localhost/kithly-api/api/                        │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Authentication                                      │   │
│  │  • login.php      ──► Validate & return JWT         │   │
│  │  • signup.php     ──► Create user + JWT             │   │
│  │  • me.php         ──► Get current user              │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Shops Management                                    │   │
│  │  • shops/list.php   ──► List all shops              │   │
│  │  • shops/get.php    ──► Get single shop             │   │
│  │  • shops/create.php ──► Create new shop             │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Products Management                                 │   │
│  │  • products/list.php   ──► List products by shop    │   │
│  │  • products/get.php    ──► Get single product       │   │
│  │  • products/create.php ──► Create product           │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Orders & Trust Loop (CRITICAL)                      │   │
│  │  • orders/create.php ──► Create PENDING order       │   │
│  │                          Returns collection_token    │   │
│  │  • orders/update.php ──► Update order status        │   │
│  │  • orders/get-by-code.php ──► QR code lookup        │   │
│  │  • orders/verify.php ──► Mark as collected          │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Payment Integration (Flutterwave)                   │   │
│  │  • payments/initiate.php ──► Start payment          │   │
│  │  • payments/verify.php ──► Verify transaction       │   │
│  │  • payments/webhook.php ──► Handle callback         │   │
│  └──────────────────────────────────────────────────────┘   │
│                           │                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Middleware                                          │   │
│  │  • auth.php ──► JWT verification                     │   │
│  │  • CORS headers in every file                       │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ PDO (PHP Data Objects)
                           │ Prepared statements
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    MySQL DATABASE                           │
│  🗄️ localhost:3307/KithLy                                   │
│                                                             │
│  Tables:                                                    │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐         │
│  │   users     │  │    shops    │  │   products   │         │
│  ├─────────────┤  ├─────────────┤  ├──────────────┤         │
│  │ id          │  │ id          │  │ id           │         │
│  │ name        │  │ name        │  │ name         │         │
│  │ email       │  │ description │  │ price        │         │
│  │ password    │  │ category    │  │ stock        │         │
│  │ phone       │  │ location    │  │ shop_id (FK) │         │
│  │ user_type   │  │ is_verified │  │ type         │         │
│  └─────────────┘  └─────────────┘  └──────────────┘         │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              orders (CRITICAL)                       │   │
│  ├──────────────────────────────────────────────────────┤   │
│  │ id (PK)             VARCHAR(50) "ORD-20260108-001"  │   │
│  │ customer_name       VARCHAR(255)                     │   │
│  │ total               DECIMAL(10,2)                    │   │
│  │ status              ENUM('pending','paid','collected')│  │
│  │ collection_code     VARCHAR(20) UNIQUE ← QR Token   │   │
│  │ paid_on             TIMESTAMP NULL                   │   │
│  │ collected_on        TIMESTAMP NULL                   │   │
│  │ shop_id (FK)        INT                              │   │
│  │ items               JSON                             │   │
│  │ recipient_phone     VARCHAR(20)                      │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘

```

---

## 🔄 Main Data Flows

### 1️⃣ Authentication Flow

```
User enters credentials
       │
       ▼
LoginPage.tsx
       │
       ▼
authApi.login({ email, password })
       │
       ▼
POST /login.php
       │
       ▼
PHP validates against users table
       │
       ▼
Generate JWT token
       │
       ▼
Return { success, data: { user, token } }
       │
       ▼
Frontend stores token in localStorage
       │
       ▼
Redirect to CustomerPortal / ShopPortal
```

---

### 2️⃣ Shop & Product Discovery Flow

```
User opens CustomerDashboard
       │
       ▼
shopsApi.getAll()
       │
       ▼
GET /shops/list.php
       │
       ▼
SELECT * FROM shops
       │
       ▼
Return { success, data: [shops] }
       │
       ▼
Display shop cards
       │
User clicks shop
       ▼
ShopView.tsx
       │
       ▼
productsApi.getAll(shopId)
       │
       ▼
GET /products/list.php?shopId=1
       │
       ▼
SELECT * FROM products WHERE shop_id = 1
       │
       ▼
Return { success, data: [products] }
       │
       ▼
Display product list + Add to Cart
```

---

### 3️⃣ Checkout & Payment Flow (CRITICAL)

```
User clicks "Checkout"
       │
       ▼
CheckoutPage.tsx
       │
Step 1: Create PENDING order BEFORE payment
       ▼
ordersApi.create({
  customerName: "John",
  total: 125.50,
  status: "pending",
  shopId: 1,
  items: [...]
})
       │
       ▼
POST /orders/create.php
       │
       ▼
PHP generates:
  - orderId: "ORD-20260108-001"
  - collectionCode: "ABC123" (QR token)
       │
       ▼
INSERT INTO orders (..., status='pending')
       │
       ▼
Return {
  success: true,
  data: { id, status: "pending", ... },
  collection_token: "ABC123"
}
       │
       ▼
Frontend stores orderId + collection_token
       │
Step 2: Redirect to Flutterwave
       ▼
window.location = flutterwaveUrl + "?tx_ref=" + orderId
       │
User completes payment on Flutterwave
       ▼
Flutterwave redirects back with transaction_id
       │
Step 3: Verify payment
       ▼
ordersApi.verifyPayment(orderId, transactionId)
       │
       ▼
POST /payments/verify.php
       │
       ▼
PHP calls Flutterwave API to verify
       │
       ▼
UPDATE orders SET status='paid', paid_on=NOW()
WHERE id = orderId
       │
       ▼
Return { success: true }
       │
       ▼
Redirect to OrderSuccessPage
       │
Step 4: Show QR Code
       ▼
OrderSuccessPage.tsx
       │
       ▼
Display QR code from collection_token "ABC123"
       │
User receives "Golden Receipt" for pickup
```

---

### 4️⃣ QR Code Verification Flow (Shop Portal)

```
Shop owner opens ShopPortal
       │
Scans customer's QR code
       ▼
ScannedCode = "ABC123"
       │
       ▼
ordersApi.getByCode("ABC123")
       │
       ▼
GET /orders/get-by-code.php?code=ABC123
       │
       ▼
SELECT * FROM orders WHERE collection_code = 'ABC123'
       │
       ▼
Return { success, data: { id, status: "paid", ... } }
       │
       ▼
Display order details
       │
Shop confirms pickup
       ▼
ordersApi.verifyAndCollect(orderId, 'scan')
       │
       ▼
POST /orders/verify.php
       │
       ▼
UPDATE orders 
SET status='collected', collected_on=NOW()
WHERE id = orderId
       │
       ▼
Return { success: true }
       │
       ▼
Show success message
Order complete! ✅
```

---

## 📊 Status Progression

```
Order Lifecycle:

┌─────────┐       Payment       ┌──────┐      QR Scan      ┌───────────┐
│ PENDING │  ───────────────►   │ PAID │  ───────────────►  │ COLLECTED │
└─────────┘   (Flutterwave)     └──────┘   (Shop verifies)  └───────────┘
     │                              │                             │
     │                              │                             │
   Created                      Can generate                  Final state
   before                       QR code                       (payout ready)
   payment                      for pickup
```

---

## 🔐 Security Layers

### 1. CORS Protection
```php
// Every PHP file starts with:
header('Access-Control-Allow-Origin: http://localhost:5173');
```
Prevents unauthorized domains from accessing API.

---

### 2. JWT Authentication
```
Frontend                          Backend

localStorage                      JWT Secret Key
   │                                    │
   ├─ Token: "eyJ..."                   │
   │                                    │
   ▼                                    ▼
HTTP Request                      Verify signature
Authorization: Bearer eyJ...      Decode payload
   │                                    │
   ▼                                    ▼
Protected endpoint                Check expiry
   │                                    │
   ▼                                    ▼
If valid: Process request         Return user data
If invalid: 401 Unauthorized      
```

---

### 3. Public vs Protected Endpoints

**Public (No Token Required):**
- `/shops/list.php` - Anyone can browse shops
- `/products/list.php` - Anyone can view products
- `/orders/get-by-code.php` - For QR code scanning (shops need to verify without customer login)
- `/login.php`, `/signup.php` - Authentication endpoints

**Protected (Token Required):**
- `/products/create.php` - Only shop owners
- `/orders/create.php` - Customer must be logged in (or guest checkout)
- `/orders/verify.php` - Only shop owners
- `/me.php` - Get current user

---

## 📂 File Structure

```
Project Root/
│
├── Frontend (React)
│   └── src/
│       ├── config/
│       │   └── api.config.ts ──────► API endpoints + base URL
│       │
│       ├── services/
│       │   └── api/
│       │       ├── httpClient.ts ──► HTTP wrapper + auth
│       │       ├── authApi.ts ─────► Login, register, JWT
│       │       ├── shopsApi.ts ────► Shop operations
│       │       ├── productsApi.ts ─► Product operations
│       │       ├── ordersApi.ts ───► Orders + payments
│       │       └── index.ts ───────► Unified exports
│       │
│       ├── components/
│       │   ├── LoginPage.tsx
│       │   ├── CustomerDashboard.tsx
│       │   ├── CheckoutPage.tsx
│       │   └── OrderSuccessPage.tsx
│       │
│       └── types/
│           └── index.ts ───────────► TypeScript interfaces
│
├── Backend (PHP - XAMPP htdocs)
│   └── kithly-api/
│       └── api/
│           ├── config/
│           │   └── db.php ─────────► MySQL connection
│           │
│           ├── middleware/
│           │   └── auth.php ───────► JWT verification
│           │
│           ├── login.php
│           ├── signup.php
│           ├── me.php
│           │
│           ├── shops/
│           │   ├── list.php
│           │   ├── get.php
│           │   └── create.php
│           │
│           ├── products/
│           │   ├── list.php
│           │   ├── get.php
│           │   ├── create.php
│           │   ├── update.php
│           │   └── delete.php
│           │
│           ├── orders/
│           │   ├── create.php ─────► Returns collection_token
│           │   ├── list.php
│           │   ├── get.php
│           │   ├── get-by-code.php ► QR lookup
│           │   ├── update.php
│           │   └── verify.php ─────► Mark as collected
│           │
│           └── payments/
│               ├── initiate.php
│               ├── verify.php ─────► Verify with Flutterwave
│               └── webhook.php ────► Flutterwave callback
│
└── Documentation
    ├── PHP_BACKEND_CONTRACT.md ───► Complete API spec
    ├── FRONTEND_INTEGRATION_SUMMARY.md ─► Frontend changes
    ├── PHP_RESPONSE_GUIDE.md ─────► PHP code templates
    └── ARCHITECTURE.md ───────────► This file
```

---

## 🧪 Testing Strategy

### Mock Mode (No Backend)
```env
VITE_API_MODE=mock
```
- Uses `mockDatabase.ts`
- Great for UI development
- No XAMPP needed

### Live Mode (Full Stack)
```env
VITE_API_MODE=live
VITE_API_URL=http://localhost/kithly-api/api
```
- All requests go to PHP
- Requires XAMPP running
- End-to-end testing

---

## 🎯 Critical Success Factors

### ✅ MUST HAVE for Launch

1. **Order Creation Returns collection_token**
   ```json
   {
     "success": true,
     "data": { "id": "ORD-001", ... },
     "collection_token": "ABC123" ← CRITICAL for QR code
   }
   ```

2. **CORS Headers in ALL PHP Files**
   ```php
   header('Access-Control-Allow-Origin: http://localhost:5173');
   ```

3. **Consistent Response Format**
   ```json
   { "success": true|false, "data": {...} }
   ```

4. **JWT Token Validation**
   - Generate on login/register
   - Verify on protected endpoints
   - Return 401 if invalid

5. **Order Status Flow**
   ```
   pending → paid → collected
   ```

---

## 🚀 Deployment Checklist

### Frontend (React)
- [ ] Build production bundle: `npm run build`
- [ ] Deploy to hosting (Vercel, Netlify, etc.)
- [ ] Update CORS origin in PHP to production URL

### Backend (PHP)
- [ ] Move from XAMPP to production server
- [ ] Update database credentials
- [ ] Set strong JWT secret key
- [ ] Configure Flutterwave live keys
- [ ] Enable HTTPS
- [ ] Update `baseURL` in frontend to production API

---

**System Status:** ✅ Architecture Complete  
**Next:** Implement PHP endpoints per contract

---

**End of Architecture Overview**
