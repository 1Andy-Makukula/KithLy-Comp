<?php
require_once '../../config/db.php'; 

// This file ONLY handles POST requests (Writing data)
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

try {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid JSON input']);
        exit;
    }

    // Validate required fields
    if (!isset($input['total']) || !isset($input['shop_id'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Missing required fields: total, shop_id']);
        exit;
    }

    $pdo->beginTransaction();

    // Generate unique order ID
    $orderId = 'ORD-' . date('Ymd') . '-' . str_pad(rand(1, 999), 3, '0', STR_PAD_LEFT);
    
    // Generate collection code (QR token) - 6 chars uppercase
    $collectionCode = strtoupper(substr(md5(uniqid()), 0, 6));

    // 1. Insert Order
    $stmt = $pdo->prepare("
        INSERT INTO orders (
            buyer_id, shop_id, recipient_name, recipient_phone, 
            total_amount, status, payment_method, collection_code, created_at
        ) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, NOW())
    ");
    
    $stmt->execute([
        $input['buyer_id'] ?? null,
        $input['shop_id'],
        $input['recipient_name'] ?? $input['customerName'] ?? 'Guest',
        $input['recipient_phone'] ?? '',
        $input['total'],
        $input['payment_method'] ?? 'Flutterwave',
        $collectionCode
    ]);
    
    $dbOrderId = $pdo->lastInsertId();

    // 2. Insert Items
    if (isset($input['items']) && is_array($input['items'])) {
        $itemStmt = $pdo->prepare("
            INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal) 
            VALUES (?, ?, ?, ?, ?)
        ");
        
        foreach ($input['items'] as $item) {
            $productId = $item['id'] ?? $item['product_id'] ?? null;
            $quantity = $item['quantity'] ?? 1;
            $price = $item['price'] ?? $item['unit_price'] ?? 0;
            
            $itemStmt->execute([
                $dbOrderId,
                $productId,
                $quantity,
                $price,
                $price * $quantity
            ]);
        }
    }

    $pdo->commit();

    // Fetch created order with shop details for response
    $stmt = $pdo->prepare("
        SELECT o.*, s.name as shop_name, s.logo_url as shop_image
        FROM orders o
        LEFT JOIN shops s ON o.shop_id = s.id
        WHERE o.id = ?
    ");
    $stmt->execute([$dbOrderId]);
    $order = $stmt->fetch();

    // Fetch order items
    $itemStmt = $pdo->prepare("
        SELECT oi.*, p.name as product_name, p.image_url as product_image
        FROM order_items oi
        LEFT JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
    ");
    $itemStmt->execute([$dbOrderId]);
    $items = $itemStmt->fetchAll();

    // Format response to match frontend expectations
    $formattedOrder = [
        'id' => $orderId, // Use generated order ID for display
        'dbId' => (int)$dbOrderId, // Internal database ID
        'customerName' => $order['recipient_name'],
        'total' => (float)$order['total_amount'],
        'itemCount' => count($items),
        'status' => $order['status'],
        'collectionCode' => $order['collection_code'],
        'shopId' => $order['shop_id'] ? (int)$order['shop_id'] : null,
        'shopName' => $order['shop_name'] ?? null,
        'shopImage' => $order['shop_image'] ?? null,
        'items' => array_map(function($item) {
            return [
                'id' => (int)$item['product_id'],
                'name' => $item['product_name'] ?? 'Product',
                'quantity' => (int)$item['quantity'],
                'price' => (float)$item['unit_price'],
                'subtotal' => (float)$item['subtotal'],
                'image' => $item['product_image'] ?? null
            ];
        }, $items),
        'createdAt' => $order['created_at'],
        'paymentMethod' => $order['payment_method']
    ];

    // Return standardized response format
    echo json_encode([
        'success' => true,
        'data' => $formattedOrder,
        'collection_token' => $collectionCode, // Frontend expects this for QR code
        'message' => 'Order created successfully'
    ]);

} catch (PDOException $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    http_response_code(500);
    echo json_encode([
        'success' => false, 
        'message' => 'Database Error: ' . $e->getMessage()
    ]);
} catch (Exception $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    http_response_code(500);
    echo json_encode([
        'success' => false, 
        'message' => 'Server Error: ' . $e->getMessage()
    ]);
}
?>