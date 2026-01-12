<?php
// Enable error reporting for debugging
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Try to find db.php in common locations
$paths = [
    '../config/db.php',       // If in api/orders/
    '../../config/db.php',    // If in api/orders/ (and config is in root)
    '../../api/config/db.php' // If in api/orders/
];

$dbLoaded = false;
foreach ($paths as $path) {
    $fullPath = __DIR__ . '/' . $path;
    if (file_exists($fullPath)) {
        require_once $fullPath;
        $dbLoaded = true;
        break;
    }
}

if (!$dbLoaded) {
    http_response_code(500);
    echo json_encode([
        'success' => false, 
        'message' => 'Database config not found. Checked: ' . implode(', ', $paths) . '. Current dir: ' . __DIR__
    ]);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid JSON input']);
    exit();
}

try {
    // Generate unique order ID
    $orderId = 'ORD-' . date('Ymd') . '-' . str_pad(rand(1, 999), 3, '0', STR_PAD_LEFT);
    
    // Generate collection code (QR token)
    $collectionCode = strtoupper(substr(md5(uniqid()), 0, 6));
    
    // Debug: Log input
    // file_put_contents('debug_log.txt', print_r($input, true), FILE_APPEND);

    $stmt = $pdo->prepare("
        INSERT INTO orders (id, customer_name, total, item_count, status, collection_code, shop_id, items)
        VALUES (?, ?, ?, ?, 'pending', ?, ?, ?)
    ");
    
    $stmt->execute([
        $orderId,
        $input['customerName'] ?? 'Guest',
        $input['total'],
        $input['itemCount'],
        $collectionCode,
        $input['shopId'] ?? null,
        json_encode($input['items'] ?? [])
    ]);
    
    // Fetch created order
    $stmt = $pdo->prepare("SELECT * FROM orders WHERE id = ?");
    $stmt->execute([$orderId]);
    $order = $stmt->fetch();
    
    if (!$order) {
        throw new Exception("Order created but could not be fetched.");
    }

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
        'collection_token' => $collectionCode
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database Error: ' . $e->getMessage()]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server Error: ' . $e->getMessage()]);
}
?>
