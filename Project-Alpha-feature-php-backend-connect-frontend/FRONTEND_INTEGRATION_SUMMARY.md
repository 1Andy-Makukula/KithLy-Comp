# KithLy Frontend Integration Summary
**Date:** 2026-01-08  
**Integration Type:** React/TypeScript → PHP/MySQL (XAMPP)

---

## ✅ Completed Refactoring

### 1. API Configuration Updated
**File:** `src/config/api.config.ts`

**Changes:**
- Updated `baseURL` to use `VITE_API_URL` from `.env` → `http://localhost/kithly-api/api`
- Changed default mode from `'mock'` to `'live'` for PHP backend
- Refactored all endpoint paths to match PHP naming convention (`.php` files)
- Updated endpoint structure from RESTful routes to query-based PHP endpoints

**Example:**
```typescript
// Before (Django)
PRODUCTS: {
  LIST: '/products/',
  DETAIL: (id: number) => `/products/${id}/`,
}

// After (PHP)
PRODUCTS: {
  LIST: '/products/list.php',
  DETAIL: (id: number) => `/products/get.php?id=${id}`,
}
```

---

### 2. New Services Created

#### **shopsApi.ts** ✨ NEW
**Location:** `src/services/api/shopsApi.ts`

**Methods:**
- `getAll()` - Fetch all shops from PHP backend
- `getById(shopId)` - Fetch single shop
- `create(shopData)` - Create new shop
- `update(shopId, updates)` - Update shop
- `delete(shopId)` - Delete shop

**Key Features:**
- Handles PHP response structure: `{ success, data, message }`
- Switches between mock and live mode
- Proper error handling and logging
- No auth required for public endpoints (shops list)

---

#### **authApi.ts** ✨ NEW (Replaces Firebase)
**Location:** `src/services/api/authApi.ts`

**Methods:**
- `login(credentials)` - Authenticate with PHP backend
- `register(data)` - Register new user (customer or shop)
- `logout()` - Clear session and token
- `getCurrentUser()` - Get authenticated user data
- `isAuthenticated()` - Check if user has valid token
- `getToken()` - Retrieve stored JWT token

**Key Features:**
- JWT token management using `localStorage`
- Automatic token storage on successful login/register
- Token validation for protected routes
- Compatible with existing auth context/providers

**Migration Path from Firebase:**
```typescript
// Before (Firebase)
import { authService } from '@/services/authService';
await authService.login(email, password);

// After (PHP)
import { authApi } from '@/services/api';
const response = await authApi.login({ email, password });
if (response.success) {
  // User is authenticated, token stored automatically
}
```

---

### 3. Refactored Existing Services

#### **productsApi.ts** 🔄 REFACTORED
**Key Changes:**
- Added PHP response wrapper handling: `{ success, data }`
- Changed all mutation methods to use `POST` instead of `PATCH/DELETE`
- Added `requiresAuth: false` for public product listings
- Updated return types to nullable (`Product | null`) for better error handling
- Comprehensive try-catch blocks with error logging

**Example:**
```typescript
// Before
const products = await httpClient.get<Product[]>(endpoint);

// After
const response = await httpClient.get<{ success: boolean; data: Product[] }>(
  endpoint,
  { requiresAuth: false }
);
if (response.success && Array.isArray(response.data)) {
  return response.data;
}
return [];
```

---

#### **ordersApi.ts** 🔄 REFACTORED (CRITICAL)
**Key Changes:**
- **NEW METHOD:** `verifyPayment(orderId, transactionId)` - For Flutterwave verification
- Updated `create()` to handle `collection_token` for QR code generation
- Changed order creation to always start with `status: 'pending'`
- Updated `update()` to use POST with payload: `{ orderId, ...updates }`
- Removed `exportToCSV()` method (not needed for MVP)

**Critical Flow for Checkout:**
```typescript
// 1. Create order BEFORE Flutterwave redirect
const order = await ordersApi.create({
  customerName: 'John Doe',
  total: 125.50,
  status: 'pending', // Always pending initially
  items: [...],
  shopId: 1,
});

// 2. Order is created with collection_token
console.log(order.collectionCode); // "ABC123" for QR code

// 3. Redirect user to Flutterwave with order.id

// 4. After payment, verify
const verified = await ordersApi.verifyPayment(order.id, transactionId);

// 5. Order status auto-updates to 'paid' in database
```

---

### 4. Service Exports Updated
**File:** `src/services/api/index.ts`

**New Exports:**
```typescript
export { shopsApi } from './shopsApi';
export { authApi } from './authApi';

export const api = {
  orders: ordersApi,
  products: productsApi,
  shops: shopsApi,    // ✨ NEW
  auth: authApi,      // ✨ NEW
};
```

**Usage:**
```typescript
import { api } from '@/services/api';

// Fetch shops
const shops = await api.shops.getAll();

// Login
const response = await api.auth.login({ email, password });

// Create order
const order = await api.orders.create(orderData);
```

---

## 🔧 Environment Configuration

### `.env` File (Already Configured)
```env
VITE_API_URL=http://localhost/kithly-api/api
```

**Optional Overrides:**
```env
# To switch back to mock mode during development
VITE_API_MODE=mock

# Custom token key (optional)
VITE_AUTH_TOKEN_KEY=kithly_jwt_token
```

---

## 🔐 Authentication Flow

### Old Flow (Firebase)
1. User submits login form
2. `authService.login(email, password)`
3. Firebase validates credentials
4. Returns Firebase User object
5. Store user in Auth Context

### New Flow (PHP/MySQL)
1. User submits login form
2. `authApi.login({ email, password })`
3. PHP validates against `users` table
4. Returns JWT token + user data
5. Token auto-stored in `localStorage`
6. Store user in Auth Context

**Token Storage:**
- Key: `kithly_auth_token` (configurable)
- Location: `localStorage`
- Format: JWT string
- Automatic inclusion in protected API calls via `httpClient`

---

## 📦 Order & Payment Integration

### Trust Loop (Pending → Paid → Collected)

#### **Step 1: Create Pending Order**
```typescript
const order = await api.orders.create({
  customerName: user.name,
  customerAvatar: user.avatar,
  total: cartTotal,
  itemCount: cart.length,
  status: 'pending', // Required
  shopId: selectedShop.id,
  shopName: selectedShop.name,
  items: cart.map(item => ({
    productId: item.product.id,
    name: item.product.name,
    price: item.product.price,
    quantity: item.quantity,
  })),
  recipient_phone: user.phone,
  pickupTime: 'ASAP',
});
```

**Backend Response:**
```json
{
  "success": true,
  "data": {
    "id": "ORD-20260108-001",
    "status": "pending",
    "total": 125.50,
    ...
  },
  "collection_token": "ABC123"
}
```

---

#### **Step 2: Redirect to Flutterwave**
```typescript
// Initialize Flutterwave payment
const paymentData = {
  tx_ref: order.id,
  amount: order.total,
  currency: "ZMW",
  redirect_url: `http://localhost:5173/verify-payment`,
  customer: {
    email: user.email,
    name: user.name,
    phone: user.phone,
  },
};

// Redirect to Flutterwave checkout
window.location.href = flutterwaveCheckoutUrl;
```

---

#### **Step 3: Verify Payment**
```typescript
// After Flutterwave redirect back
const urlParams = new URLSearchParams(window.location.search);
const transactionId = urlParams.get('transaction_id');
const orderId = urlParams.get('tx_ref');

// Verify with backend
const verified = await api.orders.verifyPayment(orderId, transactionId);

if (verified) {
  // Order status is now 'paid'
  // Show success page with QR code
  navigate(`/order-success?orderId=${orderId}`);
}
```

---

#### **Step 4: Show QR Code (Golden Receipt)**
```typescript
// In OrderSuccessPage.tsx
const order = await api.orders.getById(orderId);

// Generate QR code from collection token
const qrCodeData = order.collectionCode; // "ABC123"

// Display QR code for customer to show at pickup
<QRCode value={qrCodeData} size={200} />
```

---

#### **Step 5: Shop Verification (QR Scan)**
```typescript
// In Shop Portal
const scannedCode = "ABC123"; // From QR scanner

// Fetch order
const order = await api.orders.getByCode(scannedCode);

if (order && order.status === 'paid') {
  // Mark as collected
  const success = await api.orders.verifyAndCollect(
    order.id,
    'scan' // or 'manual'
  );
  
  if (success) {
    // Order is now 'collected'
    // Show success message
  }
}
```

---

## 🌐 CORS Requirements

**ALL PHP files MUST include:**
```php
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}
```

**Why?** React dev server runs on `localhost:5173`, PHP runs on `localhost:80`

---

## 🧪 Testing Strategy

### 1. Mock Mode (No PHP Required)
```env
VITE_API_MODE=mock
```
- Uses in-memory data from `mockDatabase.ts`
- Great for UI development
- No backend required

### 2. Live Mode (PHP Backend)
```env
VITE_API_MODE=live
```
- All API calls go to `http://localhost/kithly-api/api`
- Requires XAMPP running
- Requires PHP endpoints implemented

### 3. Hybrid Testing
```typescript
// Override mode per component
import { API_CONFIG } from '@/config/api.config';

// Force mock for specific test
const originalMode = API_CONFIG.mode;
API_CONFIG.mode = 'mock';
// ... run test
API_CONFIG.mode = originalMode;
```

---

## 📋 Next Steps (Integration Checklist)

### Frontend Tasks ✅ COMPLETE
- [x] Update API configuration
- [x] Create shopsApi service
- [x] Create authApi service
- [x] Refactor productsApi
- [x] Refactor ordersApi
- [x] Update service exports
- [x] Document integration

### Backend Tasks (PHP) ⏳ PENDING
See `PHP_BACKEND_CONTRACT.md` for full specification

**Priority 1: Authentication**
- [ ] Implement `/login.php`
- [ ] Implement `/signup.php`
- [ ] Implement JWT token generation
- [ ] Create `users` table

**Priority 2: Core Data**
- [ ] Implement `/shops/list.php`
- [ ] Implement `/shops/get.php`
- [ ] Implement `/products/list.php`
- [ ] Implement `/products/get.php`

**Priority 3: Order Flow (CRITICAL)**
- [ ] Implement `/orders/create.php` with `collection_token` generation
- [ ] Implement `/orders/get-by-code.php` (for QR lookup)
- [ ] Implement `/orders/verify.php` (for collection)
- [ ] Implement `/orders/update.php` (for status changes)

**Priority 4: Payment Integration**
- [ ] Implement `/payments/initiate.php` (Flutterwave)
- [ ] Implement `/payments/verify.php` (Flutterwave verification)
- [ ] Implement `/payments/webhook.php` (Flutterwave callback)

### Component Updates Required
- [ ] Update login/register components to use `authApi`
- [ ] Update customer dashboard to fetch shops from `api.shops.getAll()`
- [ ] Update shop view to fetch products from `api.products.getAll(shopId)`
- [ ] Update checkout flow to use `api.orders.create()` before Flutterwave
- [ ] Update OrderSuccessPage to show QR code from `order.collectionCode`
- [ ] Update shop portal to use `api.orders.getByCode()` for QR scanning

---

## 🚀 Quick Start (Once Backend is Ready)

### 1. Start XAMPP
```bash
# Start Apache and MySQL
# Ensure MySQL runs on port 3307
# Database: KithLy
```

### 2. Start React Dev Server
```bash
npm run dev
# Runs on http://localhost:5173
```

### 3. Test API Connection
```typescript
// In browser console
import { api } from './services/api';
const shops = await api.shops.getAll();
console.log(shops);
```

### 4. Test Authentication
```typescript
const response = await api.auth.login({
  email: 'test@example.com',
  password: 'password123'
});
console.log(response);
```

---

## 🔍 Debugging

### Check API Mode
```typescript
import { isMockMode } from '@/config/api.config';
console.log('Mock mode:', isMockMode()); // Should be false
```

### Check Auth Token
```typescript
import { getAuthToken } from '@/config/api.config';
console.log('Token:', getAuthToken());
```

### Monitor Network Calls
- Open Chrome DevTools → Network tab
- Filter by "XHR"
- Look for calls to `localhost/kithly-api/api`
- Check request/response structure

### Common Errors

**CORS Error:**
```
Access to fetch at 'http://localhost/kithly-api/api/...' has been blocked by CORS policy
```
**Fix:** Add CORS headers to PHP file

**401 Unauthorized:**
```
{"success": false, "message": "Unauthorized"}
```
**Fix:** Check `Authorization: Bearer {token}` header is being sent

**404 Not Found:**
```
{"success": false, "message": "Endpoint not found"}
```
**Fix:** Check PHP file exists and path is correct

---

## 📚 Key Files Reference

### Configuration
- `src/config/api.config.ts` - API endpoints and settings
- `.env` - Environment variables

### Services (API Layer)
- `src/services/api/httpClient.ts` - HTTP wrapper with auth
- `src/services/api/authApi.ts` - Authentication
- `src/services/api/shopsApi.ts` - Shops CRUD
- `src/services/api/productsApi.ts` - Products CRUD
- `src/services/api/ordersApi.ts` - Orders and payments
- `src/services/api/index.ts` - Unified exports

### Documentation
- `PHP_BACKEND_CONTRACT.md` - Complete backend API spec
- `FRONTEND_INTEGRATION_SUMMARY.md` - This file

---

**Integration Status:** ✅ Frontend refactoring complete  
**Next:** Implement PHP backend endpoints per contract specification

---

**End of Summary**
