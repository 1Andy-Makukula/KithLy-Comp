# KithLy Integration Quick Start Guide
**Get up and running in 5 minutes**

---

## ✅ What's Already Done

The **React frontend has been fully refactored** and is ready to connect to your PHP backend:

- ✅ API configuration updated for PHP endpoints
- ✅ New `authApi` service (replaces Firebase)
- ✅ New `shopsApi` service for shop management
- ✅ Refactored `productsApi` for PHP integration
- ✅ Refactored `ordersApi` with Flutterwave flow
- ✅ All services use proper PHP response structure
- ✅ JWT token management implemented
- ✅ CORS support configured

---

## 🎯 What You Need to Build (PHP Backend)

### Priority 1: Core Endpoints (MVP)
Build these **4 endpoints** first to get a working demo:

1. **`/login.php`** - User authentication
2. **`/shops/list.php`** - List all shops
3. **`/products/list.php`** - List products by shop
4. **`/orders/create.php`** - Create order with QR code token

---

## 🚀 Step-by-Step Setup

### **Step 1: Start XAMPP**

1. Open XAMPP Control Panel
2. Start **Apache** and **MySQL**
3. Ensure MySQL is running on port **3307**

---

### **Step 2: Create Database**

```sql
-- Open phpMyAdmin: http://localhost/phpmyadmin
-- Create database
CREATE DATABASE KithLy;
USE KithLy;

-- Create users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    user_type ENUM('customer', 'shop') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert test user
INSERT INTO users (name, email, password, phone, user_type) 
VALUES ('Test User', 'test@kithly.com', '$2y$10$dummyHashedPassword', '+260123456789', 'customer');

-- Create shops table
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
    tier VARCHAR(20) DEFAULT 'Independent'
);

-- Insert test shop
INSERT INTO shops (name, description, category, location, is_verified, rating, tier)
VALUES ('Test Shop', 'A test shop for demo', 'Groceries', 'Lusaka', 1, 4.5, 'Verified');

-- Create products table
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    image VARCHAR(500),
    category VARCHAR(100),
    stock INT DEFAULT 0,
    shop_id INT,
    type ENUM('instant', 'made_to_order') DEFAULT 'instant',
    FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Insert test products
INSERT INTO products (name, price, category, stock, shop_id) 
VALUES 
('Apples', 25.00, 'Fruits', 100, 1),
('Bananas', 15.00, 'Fruits', 50, 1);

-- Create orders table (CRITICAL)
CREATE TABLE orders (
    id VARCHAR(50) PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    item_count INT NOT NULL,
    status ENUM('pending', 'paid', 'collected') DEFAULT 'pending',
    collection_code VARCHAR(20) UNIQUE NOT NULL,
    shop_id INT,
    items JSON,
    paid_on TIMESTAMP NULL,
    collected_on TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_id) REFERENCES shops(id)
);
```

---

### **Step 3: Create PHP Files**

Navigate to: `C:\xampp\htdocs\kithly-api\api\`

#### **File 1: `/config/db.php`**
```php
<?php
$host = 'localhost:3307';
$dbname = 'KithLy';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit();
}
?>
```

---

#### **File 2: `/login.php`** (Simplified for MVP)
```php
<?php
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'config/db.php';

$input = json_decode(file_get_contents('php://input'), true);
$email = $input['email'] ?? '';
$password = $input['password'] ?? '';

try {
    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    
    if ($user && password_verify($password, $user['password'])) {
        // Generate simple token (use JWT in production)
        $token = base64_encode($user['email'] . ':' . time());
        
        echo json_encode([
            'success' => true,
            'data' => [
                'user' => [
                    'id' => (string)$user['id'],
                    'name' => $user['name'],
                    'email' => $user['email'],
                    'userType' => $user['user_type']
                ],
                'token' => $token
            ]
        ]);
    } else {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Invalid credentials']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
```

---

#### **File 3: `/shops/list.php`**
```php
<?php
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/db.php';

try {
    $stmt = $pdo->query("SELECT * FROM shops");
    $shops = $stmt->fetchAll();
    
    $formatted = array_map(function($shop) {
        return [
            'id' => (int)$shop['id'],
            'name' => $shop['name'],
            'description' => $shop['description'],
            'profilePic' => $shop['profile_pic'],
            'coverImg' => $shop['cover_img'],
            'category' => $shop['category'],
            'location' => $shop['location'],
            'isVerified' => (bool)$shop['is_verified'],
            'rating' => (float)$shop['rating'],
            'tier' => $shop['tier'],
            'keywords' => [],
            'isFeatured' => false,
            'dateAdded' => date('Y-m-d')
        ];
    }, $shops);
    
    echo json_encode(['success' => true, 'data' => $formatted]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
```

---

#### **File 4: `/products/list.php`**
```php
<?php
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/db.php';

$shopId = $_GET['shopId'] ?? null;

try {
    if ($shopId) {
        $stmt = $pdo->prepare("SELECT * FROM products WHERE shop_id = ?");
        $stmt->execute([$shopId]);
    } else {
        $stmt = $pdo->query("SELECT * FROM products");
    }
    
    $products = $stmt->fetchAll();
    
    $formatted = array_map(function($product) {
        return [
            'id' => (int)$product['id'],
            'name' => $product['name'],
            'price' => (float)$product['price'],
            'image' => $product['image'] ?? 'https://via.placeholder.com/200',
            'category' => $product['category'],
            'stock' => (int)$product['stock'],
            'shopId' => (int)$product['shop_id'],
            'type' => $product['type'],
            'description' => $product['name']
        ];
    }, $products);
    
    echo json_encode(['success' => true, 'data' => $formatted]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
```

---

#### **File 5: `/orders/list.php`**
```php
<?php
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/db.php';

try {
    $stmt = $pdo->query("SELECT * FROM orders ORDER BY created_at DESC");
    $orders = $stmt->fetchAll();
    
    $formatted = array_map(function($order) {
        return [
            'id' => $order['id'],
            'customerName' => $order['customer_name'],
            'total' => (float)$order['total'],
            'itemCount' => (int)$order['item_count'],
            'status' => $order['status'],
            'collectionCode' => $order['collection_code'],
            'shopId' => $order['shop_id'] ? (int)$order['shop_id'] : null,
            'items' => json_decode($order['items'], true),
            'paidOn' => $order['paid_on'],
            'collectedOn' => $order['collected_on']
        ];
    }, $orders);
    
    echo json_encode(['success' => true, 'data' => $formatted]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
```

---

#### **File 6: `/orders/create.php`** ⭐ CRITICAL
```php
<?php
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/db.php';

$input = json_decode(file_get_contents('php://input'), true);

try {
    // Generate unique order ID
    $orderId = 'ORD-' . date('Ymd') . '-' . str_pad(rand(1, 999), 3, '0', STR_PAD_LEFT);
    
    // Generate collection code (QR token)
    $collectionCode = strtoupper(substr(md5(uniqid()), 0, 6));
    
    $stmt = $pdo->prepare("
        INSERT INTO orders (id, customer_name, total, item_count, status, collection_code, shop_id, items)
        VALUES (?, ?, ?, ?, 'pending', ?, ?, ?)
    ");
    
    $stmt->execute([
        $orderId,
        $input['customerName'],
        $input['total'],
        $input['itemCount'],
        $collectionCode,
        $input['shopId'] ?? null,
        json_encode($input['items'])
    ]);
    
    // Fetch created order
    $stmt = $pdo->prepare("SELECT * FROM orders WHERE id = ?");
    $stmt->execute([$orderId]);
    $order = $stmt->fetch();
    
    $formatted = [
        'id' => $order['id'],
        'customerName' => $order['customer_name'],
        'total' => (float)$order['total'],
        'itemCount' => (int)$order['item_count'],
        'status' => $order['status'],
        'collectionCode' => $order['collection_code'],
        'shopId' => $order['shop_id'] ? (int)$order['shop_id'] : null,
        'items' => json_decode($order['items'], true),
        'paidOn' => $order['paid_on'],
        'collectedOn' => $order['collected_on']
    ];
    
    echo json_encode([
        'success' => true,
        'data' => $formatted,
        'collection_token' => $collectionCode // For QR code
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
```

---

### **Step 4: Test Backend**

Open your browser and test:

1. **Shops List:**
   ```
   http://localhost/kithly-api/api/shops/list.php
   ```
   Should return: `{"success":true,"data":[...]}`

2. **Products List:**
   ```
   http://localhost/kithly-api/api/products/list.php?shopId=1
   ```

3. **Login (use Postman or curl):**
   ```bash
   curl -X POST http://localhost/kithly-api/api/login.php \
     -H "Content-Type: application/json" \
     -d '{"email":"test@kithly.com","password":"password123"}'
   ```

---

### **Step 5: Test Frontend Integration**

1. Ensure React dev server is running:
   ```bash
   npm run dev
   ```

2. Open browser console (F12)

3. Test API calls:
   ```javascript
   // Test shops
   const response = await fetch('http://localhost/kithly-api/api/shops/list.php');
   const data = await response.json();
   console.log(data);
   
   // Test with frontend service
   import { api } from './src/services/api';
   const shops = await api.shops.getAll();
   console.log(shops);
   ```

---

## 🎉 Success Criteria

You'll know it's working when:

✅ Login page authenticates users  
✅ Customer dashboard displays shops from MySQL  
✅ Clicking a shop loads products from database  
✅ Checkout creates an order with QR code token  
✅ No CORS errors in console  
✅ All API calls return `{success: true, data: [...]}`  

---

## 🐛 Troubleshooting

### **CORS Error**
```
Access to fetch has been blocked by CORS policy
```
**Fix:** Add CORS headers to top of PHP file:
```php
header('Access-Control-Allow-Origin: http://localhost:5173');
```

---

### **404 Not Found**
```
GET http://localhost/kithly-api/api/shops/list.php 404
```
**Fix:** 
- Check file exists at `C:\xampp\htdocs\kithly-api\api\shops\list.php`
- Check Apache is running in XAMPP

---

### **Database Connection Error**
```
{"success":false,"message":"Database connection failed"}
```
**Fix:**
- Check MySQL is running on port 3307
- Verify database name is `KithLy`
- Test connection in phpMyAdmin

---

### **Empty Data**
```
{"success":true,"data":[]}
```
**Fix:** Insert test data into database (see Step 2)

---

## 📚 Next Steps

Once the MVP is working:

1. **Implement Flutterwave:**
   - `/payments/initiate.php`
   - `/payments/verify.php`
   
2. **Add JWT Authentication:**
   - Replace simple tokens with proper JWT
   - See `PHP_RESPONSE_GUIDE.md` for template

3. **Implement Remaining Endpoints:**
   - See `PHP_BACKEND_CONTRACT.md` for full spec

4. **Test QR Code Flow:**
   - Create order → Get collection_token → Generate QR → Scan in shop portal

---

## 📁 Quick File Checklist

```
C:\xampp\htdocs\kithly-api\api\
├── config/
│   └── db.php ..................... ✅
├── login.php ...................... ✅
├── shops/
│   └── list.php ................... ✅
├── products/
│   └── list.php ................... ✅
├── orders/
│   ├── list.php ................... ✅
│   └── create.php ................. ✅
```

**That's it!** With these 5 files, you have a working backend.

---

**Integration Status:** ⏳ Backend in progress  
**Time to MVP:** 30 minutes with these templates  

---

**Need help?** Check:
- `PHP_BACKEND_CONTRACT.md` - Complete API spec
- `PHP_RESPONSE_GUIDE.md` - Code templates
- `ARCHITECTURE.md` - System overview

---

**End of Quick Start**
