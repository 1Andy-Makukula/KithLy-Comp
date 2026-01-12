# PHP Response Structure Guide
**For KithLy Backend Developers**

---

## Standard Response Format

Every PHP endpoint MUST return JSON in this exact structure:

```json
{
  "success": true,
  "data": {...},
  "message": "Optional message"
}
```

---

## Success Response Template

```php
<?php
// Include CORS headers (REQUIRED in EVERY file)
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Your logic here
$data = [
    'id' => 1,
    'name' => 'Example',
];

// Success response
http_response_code(200);
echo json_encode([
    'success' => true,
    'data' => $data,
    'message' => 'Operation successful'
]);
?>
```

---

## Error Response Template

```php
<?php
// When something goes wrong
http_response_code(400); // or 401, 404, 500
echo json_encode([
    'success' => false,
    'message' => 'Error description'
]);
exit();
?>
```

---

## Common HTTP Status Codes

- **200 OK** - Success (GET, PUT updates)
- **201 Created** - Resource created (POST create)
- **400 Bad Request** - Invalid input
- **401 Unauthorized** - Missing or invalid token
- **404 Not Found** - Resource doesn't exist
- **500 Internal Server Error** - Server error

---

## Example: GET Endpoint

**File:** `/products/list.php`

```php
<?php
// CORS headers
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database connection
require_once '../config/db.php';

try {
    // Get optional shopId from query params
    $shopId = isset($_GET['shopId']) ? intval($_GET['shopId']) : null;
    
    // Build query
    $sql = "SELECT * FROM products";
    if ($shopId) {
        $sql .= " WHERE shop_id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$shopId]);
    } else {
        $stmt = $pdo->query($sql);
    }
    
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Format response
    $formatted = array_map(function($product) {
        return [
            'id' => intval($product['id']),
            'name' => $product['name'],
            'price' => floatval($product['price']),
            'image' => $product['image'],
            'category' => $product['category'],
            'stock' => intval($product['stock']),
            'description' => $product['description'],
            'shopId' => intval($product['shop_id']),
            'type' => $product['type'],
            'leadTime' => $product['lead_time'],
        ];
    }, $products);
    
    // Success response
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'data' => $formatted
    ]);
    
} catch (Exception $e) {
    // Error response
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Failed to fetch products: ' . $e->getMessage()
    ]);
}
?>
```

---

## Example: POST Endpoint with Auth

**File:** `/products/create.php`

```php
<?php
// CORS headers
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Only accept POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed'
    ]);
    exit();
}

// Verify JWT token
require_once '../middleware/auth.php';
$user = verifyToken(); // This should decode JWT and return user

if (!$user) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'message' => 'Unauthorized'
    ]);
    exit();
}

// Get POST data
$input = json_decode(file_get_contents('php://input'), true);

// Validate required fields
if (!isset($input['name']) || !isset($input['price'])) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Missing required fields'
    ]);
    exit();
}

// Database connection
require_once '../config/db.php';

try {
    // Insert product
    $sql = "INSERT INTO products (name, price, image, category, stock, description, shop_id, type, lead_time) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        $input['name'],
        $input['price'],
        $input['image'] ?? null,
        $input['category'] ?? null,
        $input['stock'] ?? 0,
        $input['description'] ?? null,
        $input['shopId'] ?? null,
        $input['type'] ?? 'instant',
        $input['leadTime'] ?? null,
    ]);
    
    // Get inserted ID
    $productId = $pdo->lastInsertId();
    
    // Fetch and return created product
    $stmt = $pdo->prepare("SELECT * FROM products WHERE id = ?");
    $stmt->execute([$productId]);
    $product = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Format response
    $formatted = [
        'id' => intval($product['id']),
        'name' => $product['name'],
        'price' => floatval($product['price']),
        'image' => $product['image'],
        'category' => $product['category'],
        'stock' => intval($product['stock']),
        'description' => $product['description'],
        'shopId' => intval($product['shop_id']),
        'type' => $product['type'],
        'leadTime' => $product['lead_time'],
    ];
    
    // Success response
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'data' => $formatted,
        'message' => 'Product created successfully'
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Failed to create product: ' . $e->getMessage()
    ]);
}
?>
```

---

## Example: Order Creation (CRITICAL)

**File:** `/orders/create.php`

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
    
    // Generate collection code (QR code token)
    $collectionCode = strtoupper(substr(md5(uniqid()), 0, 6));
    
    // Insert order
    $sql = "INSERT INTO orders (
        id, customer_name, customer_avatar, total, item_count, status, 
        collection_code, shop_name, shop_id, message, items, recipient_phone, pickup_time
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        $orderId,
        $input['customerName'],
        $input['customerAvatar'] ?? null,
        $input['total'],
        $input['itemCount'],
        'pending', // Always start as pending
        $collectionCode,
        $input['shopName'] ?? null,
        $input['shopId'] ?? null,
        $input['message'] ?? null,
        json_encode($input['items']),
        $input['recipient_phone'] ?? null,
        $input['pickupTime'] ?? 'ASAP',
    ]);
    
    // Fetch created order
    $stmt = $pdo->prepare("SELECT * FROM orders WHERE id = ?");
    $stmt->execute([$orderId]);
    $order = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Format response
    $formatted = [
        'id' => $order['id'],
        'customerName' => $order['customer_name'],
        'customerAvatar' => $order['customer_avatar'],
        'paidOn' => $order['paid_on'],
        'collectedOn' => $order['collected_on'],
        'total' => floatval($order['total']),
        'itemCount' => intval($order['item_count']),
        'status' => $order['status'],
        'collectionCode' => $order['collection_code'],
        'shopName' => $order['shop_name'],
        'shopId' => $order['shop_id'] ? intval($order['shop_id']) : null,
        'message' => $order['message'],
        'items' => json_decode($order['items'], true),
        'recipient_phone' => $order['recipient_phone'],
        'pickupTime' => $order['pickup_time'],
    ];
    
    // IMPORTANT: Return collection_token separately for QR code
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'data' => $formatted,
        'collection_token' => $collectionCode, // For QR code generation
        'message' => 'Order created successfully'
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Failed to create order: ' . $e->getMessage()
    ]);
}
?>
```

---

## Database Configuration Template

**File:** `/config/db.php`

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
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed'
    ]);
    exit();
}
?>
```

---

## JWT Auth Middleware Template

**File:** `/middleware/auth.php`

```php
<?php
require_once __DIR__ . '/../vendor/autoload.php'; // If using composer for JWT

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

define('JWT_SECRET', 'your-secret-key-change-this'); // Use strong secret in production

function verifyToken() {
    $headers = getallheaders();
    
    if (!isset($headers['Authorization'])) {
        return null;
    }
    
    $authHeader = $headers['Authorization'];
    $token = str_replace('Bearer ', '', $authHeader);
    
    try {
        $decoded = JWT::decode($token, new Key(JWT_SECRET, 'HS256'));
        return $decoded;
    } catch (Exception $e) {
        return null;
    }
}

function generateToken($userId, $userEmail, $userType) {
    $issuedAt = time();
    $expire = $issuedAt + (60 * 60 * 24 * 7); // 7 days
    
    $payload = [
        'iat' => $issuedAt,
        'exp' => $expire,
        'userId' => $userId,
        'email' => $userEmail,
        'userType' => $userType,
    ];
    
    return JWT::encode($payload, JWT_SECRET, 'HS256');
}
?>
```

---

## Testing Your Endpoints

### Using curl:

```bash
# Test GET endpoint
curl http://localhost/kithly-api/api/products/list.php

# Test POST with auth
curl -X POST http://localhost/kithly-api/api/products/create.php \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"name": "Test Product", "price": 50}'

# Test order creation
curl -X POST http://localhost/kithly-api/api/orders/create.php \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "John Doe",
    "total": 125.50,
    "itemCount": 3,
    "shopId": 1,
    "items": []
  }'
```

### Using browser console:

```javascript
// Test in React app console
import { api } from './services/api';

// Fetch products
const products = await api.products.getAll();
console.log(products);

// Create order
const order = await api.orders.create({
  customerName: 'Test User',
  total: 100,
  itemCount: 2,
  shopId: 1,
  items: []
});
console.log(order);
```

---

## Common Pitfalls

### ❌ Wrong: Returning raw data
```php
echo json_encode($products); // Missing 'success' wrapper
```

### ✅ Correct: Using standard format
```php
echo json_encode([
    'success' => true,
    'data' => $products
]);
```

---

### ❌ Wrong: Missing CORS headers
```php
<?php
// File starts without CORS headers
$data = [...];
echo json_encode($data);
?>
```

### ✅ Correct: CORS headers first
```php
<?php
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Content-Type: application/json');

$data = [...];
echo json_encode(['success' => true, 'data' => $data]);
?>
```

---

### ❌ Wrong: Not handling OPTIONS
```php
// Browser will fail preflight CORS check
```

### ✅ Correct: Handle OPTIONS
```php
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}
```

---

## Checklist for Each Endpoint

- [ ] CORS headers at the top
- [ ] Handle OPTIONS request
- [ ] Validate request method (GET/POST)
- [ ] Parse input (`$_GET`, `file_get_contents('php://input')`)
- [ ] Validate required fields
- [ ] Check authentication if needed
- [ ] Execute database query
- [ ] Format response data (snake_case → camelCase)
- [ ] Return JSON with `{success, data, message}` structure
- [ ] Set appropriate HTTP status code
- [ ] Handle errors with try-catch

---

**End of Guide**
