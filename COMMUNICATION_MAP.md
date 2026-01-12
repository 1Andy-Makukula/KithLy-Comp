# 🔄 Frontend ↔ Backend Communication Map

**Quick Reference for KithLy Integration**

---

## 📍 API Endpoints Overview

| Frontend Call | Backend File | Method | Status |
|--------------|--------------|--------|--------|
| `api.shops.getAll()` | `/api/shops.php` | GET | ✅ Ready |
| `api.products.getByShop(id)` | `/api/products.php?shop_id=X` | GET | ✅ Ready |
| `api.orders.create(data)` | `/api/orders/create.php` | POST | ✅ Ready |
| `api.orders.getAll()` | `/api/orders/list.php` | GET | ✅ Ready |

---

## 🔗 Data Flow Examples

### **1. Shop Listing Flow**

**Frontend Request:**
```javascript
const response = await fetch('http://localhost/kithly-api/api/shops.php');
const json = await response.json();
```

**Backend Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Lusaka Bakery",
      "logoUrl": "/images/shop1.jpg",
      "location": "Cairo Road, Lusaka",
      "isVerified": true
    }
  ]
}
```

**Frontend Usage:**
```javascript
const shops = json.data; // Array of shops
shops.forEach(shop => {
  console.log(shop.name, shop.logoUrl);
});
```

---

### **2. Product Listing Flow**

**Frontend Request:**
```javascript
const response = await fetch(
  'http://localhost/kithly-api/api/products.php?shop_id=1'
);
const json = await response.json();
```

**Backend Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 5,
      "name": "Chocolate Cake",
      "price": 50.00,
      "imageUrl": "/images/cake.jpg",
      "shopId": 1
    }
  ]
}
```

**Frontend Usage:**
```javascript
const products = json.data;
products.forEach(product => {
  addToCart(product.id, product.name, product.price);
});
```

---

### **3. Order Creation Flow** ⭐ CRITICAL

**Frontend Request:**
```javascript
const orderData = {
  shop_id: 1,
  total: 150.00,
  customerName: "John Doe",
  items: [
    { id: 5, quantity: 2, price: 50.00 },
    { id: 8, quantity: 1, price: 50.00 }
  ]
};

const response = await fetch(
  'http://localhost/kithly-api/api/orders/create.php',
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData)
  }
);
const json = await response.json();
```

**Backend Response:**
```json
{
  "success": true,
  "data": {
    "id": "ORD-20260111-456",
    "customerName": "John Doe",
    "total": 150.00,
    "itemCount": 2,
    "status": "pending",
    "collectionCode": "A3B5C7",
    "shopId": 1,
    "shopName": "Lusaka Bakery",
    "items": [...]
  },
  "collection_token": "A3B5C7"
}
```

**Frontend Usage:**
```javascript
if (json.success) {
  const order = json.data;
  const qrCode = json.collection_token;
  
  // Display QR code
  generateQRCode(qrCode);
  
  // Show order details
  showOrderConfirmation(order.id, order.total);
  
  // Redirect to success page
  window.location = `/order-success?code=${qrCode}`;
}
```

---

### **4. Order Listing Flow**

**Frontend Request:**
```javascript
const response = await fetch(
  'http://localhost/kithly-api/api/orders/list.php'
);
const json = await response.json();
```

**Backend Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "customerName": "John Doe",
      "total": 150.00,
      "status": "pending",
      "shopName": "Lusaka Bakery",
      "collectionCode": "A3B5C7",
      "items": [
        {
          "name": "Chocolate Cake",
          "quantity": 2,
          "price": 50.00
        }
      ],
      "date": "2026-01-11 22:00:00"
    }
  ]
}
```

**Frontend Usage:**
```javascript
const orders = json.data;
orders.forEach(order => {
  displayOrder(order.id, order.shopName, order.total, order.status);
});
```

---

## 🎯 Field Name Mapping

**Important:** Backend uses **snake_case** in database but returns **camelCase** to frontend.

| Database Column | Backend Response | Frontend Expects |
|----------------|------------------|------------------|
| `shop_id` | `shopId` | `shopId` ✅ |
| `customer_name` | `customerName` | `customerName` ✅ |
| `recipient_name` | `customerName` | `customerName` ✅ |
| `total_amount` | `total` | `total` ✅ |
| `collection_code` | `collectionCode` | `collectionCode` ✅ |
| `logo_url` | `logoUrl` | `logoUrl` ✅ |
| `image_url` | `imageUrl` | `imageUrl` ✅ |
| `created_at` | `createdAt` | `createdAt` ✅ |

---

## 🔴 Critical Response Fields

### **Order Creation MUST Return:**

1. ✅ `success: true`
2. ✅ `data: {...}` - Complete order object
3. ✅ `collection_token` - FOR QR CODE GENERATION
4. ✅ `data.collectionCode` - Same value as collection_token
5. ✅ `data.items` - Array of order items with details
6. ✅ `data.shopName` - For display
7. ✅ `data.id` - Order ID (can be display ID like "ORD-123")

**Why collection_token is separate:**
```javascript
// Frontend needs this specifically for QR codes
const qrToken = response.collection_token;

// But also needs full order data
const order = response.data;
order.collectionCode === qrToken; // true
```

---

## 🧪 Quick Test Commands

### **Test All Endpoints:**

```bash
# 1. Shops
curl http://localhost/kithly-api/api/shops.php

# 2. Products
curl "http://localhost/kithly-api/api/products.php?shop_id=1"

# 3. Create Order
curl -X POST http://localhost/kithly-api/api/orders/create.php \
  -H "Content-Type: application/json" \
  -d '{
    "shop_id": 1,
    "total": 100,
    "customerName": "Test",
    "items": [{"id": 1, "quantity": 1, "price": 100}]
  }'

# 4. List Orders
curl http://localhost/kithly-api/api/orders/list.php
```

---

## ⚡ Error Handling

### **All endpoints return errors in this format:**

```json
{
  "success": false,
  "message": "Error description"
}
```

**HTTP Status Codes:**
- `200` - Success
- `400` - Bad Request (missing parameters)
- `405` - Method Not Allowed (wrong HTTP method)
- `500` - Server Error (database/PHP error)

**Frontend should check:**
```javascript
if (!response.ok) {
  // HTTP error
  console.error('HTTP Error:', response.status);
}

const json = await response.json();
if (!json.success) {
  // Business logic error
  alert(json.message);
}
```

---

## 📊 Data Type Reference

| Field | Type | Example |
|-------|------|---------|
| `id` | number or string | `123` or `"ORD-123"` |
| `shopId` | number | `1` |
| `total` | number (float) | `150.50` |
| `price` | number (float) | `25.99` |
| `quantity` | number (int) | `3` |
| `isVerified` | boolean | `true` |
| `status` | string | `"pending"` |
| `collectionCode` | string | `"A3B5C7"` |
| `items` | array | `[{...}, {...}]` |

---

## 🎉 Ready to Test!

**Your frontend and backend are now speaking the same language!**

### **Verification Checklist:**
- ✅ Response format matches: `{success, data, message}`
- ✅ Field names are camelCase
- ✅ Order creation returns `collection_token`
- ✅ All data types are correctly cast
- ✅ CORS headers allow frontend requests
- ✅ Error responses are standardized

**Next Step:** Test with actual frontend or use curl commands above!

---

**Happy Testing! 🚀**
