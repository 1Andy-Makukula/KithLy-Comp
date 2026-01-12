<?php
require_once '../../config/db.php'; 

// This file ONLY handles GET requests (Reading data)
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed. This file is for LISTING orders.']);
    exit;
}

try {
    // 1. Get Orders + Shop Info
    $sql = "SELECT o.id, o.total_amount AS total, o.status, o.created_at AS date, 
                   o.collection_code AS collectionCode, o.shop_id AS shopId, 
                   o.recipient_name AS customerName,
                   s.name AS shopName, s.logo_url AS shopImage
            FROM orders o
            JOIN shops s ON o.shop_id = s.id
            ORDER BY o.created_at DESC";
    
    $stmt = $pdo->query($sql);
    $orders = $stmt->fetchAll();

    // 2. Get Items for each order
    $final_orders = [];
    foreach ($orders as $order) {
        $itemStmt = $pdo->prepare("
            SELECT p.name, p.image_url as image, oi.quantity, oi.unit_price AS price, oi.subtotal
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = ?
        ");
        $itemStmt->execute([$order['id']]);
        $items = $itemStmt->fetchAll();
        
        // Format order to match frontend expectations
        $formattedOrder = [
            'id' => (int)$order['id'],
            'customerName' => $order['customerName'],
            'total' => (float)$order['total'],
            'itemCount' => count($items),
            'status' => $order['status'],
            'collectionCode' => $order['collectionCode'],
            'shopId' => (int)$order['shopId'],
            'shopName' => $order['shopName'],
            'shopImage' => $order['shopImage'],
            'date' => $order['date'],
            'items' => array_map(function($item) {
                return [
                    'name' => $item['name'],
                    'quantity' => (int)$item['quantity'],
                    'price' => (float)$item['price'],
                    'subtotal' => (float)$item['subtotal'],
                    'image' => $item['image']
                ];
            }, $items)
        ];
        
        $final_orders[] = $formattedOrder;
    }
    
    // Return standardized response format
    echo json_encode([
        'success' => true,
        'data' => $final_orders,
        'message' => 'Orders retrieved successfully'
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false, 
        'message' => 'Database Error: ' . $e->getMessage()
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false, 
        'message' => 'Server Error: ' . $e->getMessage()
    ]);
}
?>