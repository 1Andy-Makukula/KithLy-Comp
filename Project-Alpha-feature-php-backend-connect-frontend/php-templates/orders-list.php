<?php
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../../config/db.php';

// Get Authorization header
$headers = getallheaders();
$authHeader = $headers['Authorization'] ?? '';

if (!preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'No token provided']);
    exit();
}

$token = $matches[1];

// TODO: Validate token (JWT or simple token)
// For MVP/Demo, we might skip strict validation or just check if it exists
// In production, decode JWT and get user_id

try {
    // For now, return all orders or filter by user if you have user_id from token
    // $userId = decodeToken($token);
    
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
            'collectedOn' => $order['collected_on'],
            'createdAt' => $order['created_at']
        ];
    }, $orders);
    
    echo json_encode(['success' => true, 'data' => $formatted]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
