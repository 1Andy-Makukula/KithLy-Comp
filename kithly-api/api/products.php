<?php
require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

try {
    $shop_id = $_GET['shop_id'] ?? $_GET['shopId'] ?? null;

    if (!$shop_id) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'shop_id parameter is required']);
        exit;
    }

    $stmt = $pdo->prepare("SELECT * FROM products WHERE shop_id = ? AND is_active = 1");
    $stmt->execute([$shop_id]);
    $products = $stmt->fetchAll();
    
    // Format products to match frontend expectations
    $formattedProducts = array_map(function($product) {
        return [
            'id' => (int)$product['id'],
            'name' => $product['name'],
            'description' => $product['description'] ?? '',
            'price' => (float)$product['price'],
            'imageUrl' => $product['image_url'] ?? null,
            'shopId' => (int)$product['shop_id'],
            'category' => $product['category'] ?? null,
            'stock' => isset($product['stock']) ? (int)$product['stock'] : null,
            'isActive' => (bool)$product['is_active']
        ];
    }, $products);
    
    echo json_encode([
        'success' => true,
        'data' => $formattedProducts,
        'message' => 'Products retrieved successfully'
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database Error: ' . $e->getMessage()]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server Error: ' . $e->getMessage()]);
}
?>
