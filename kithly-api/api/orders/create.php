<?php
require_once '../../config/db.php';

// Generate UUID for QR Token
function generateUuid() {
    return sprintf( '%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
        mt_rand( 0, 0xffff ), mt_rand( 0, 0xffff ),
        mt_rand( 0, 0xffff ),
        mt_rand( 0, 0x0fff ) | 0x4000,
        mt_rand( 0, 0x3fff ) | 0x8000,
        mt_rand( 0, 0xffff ), mt_rand( 0, 0xffff ), mt_rand( 0, 0xffff )
    );
}

// Generate short collection code (e.g. KTH-123)
function generateCollectionCode() {
    return 'KTH-' . mt_rand(100, 999);
}

$data = json_decode(file_get_contents("php://input"), true);

$buyerId = $data['buyer_id'] ?? null;
$shopId = $data['shop_id'] ?? null;
$items = $data['items'] ?? []; // Array of {product_id, quantity, unit_price}
$totalAmount = $data['total_amount'] ?? 0;

if (!$buyerId || !$shopId || empty($items) || $totalAmount <= 0) {
    jsonResponse("error", null, "Invalid order data");
}

$secureQrToken = generateUuid();
$collectionCode = generateCollectionCode();

$pdo->beginTransaction();

try {
    // 1. Create Order
    $stmt = $pdo->prepare("INSERT INTO orders (buyer_id, shop_id, total_amount, status, collection_code, secure_qr_token) VALUES (?, ?, ?, 'Pending', ?, ?)");
    $stmt->execute([$buyerId, $shopId, $totalAmount, $collectionCode, $secureQrToken]);
    $orderId = $pdo->lastInsertId();

    // 2. Create Order Items
    $stmtItem = $pdo->prepare("INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)");

    foreach ($items as $item) {
        $subtotal = $item['quantity'] * $item['unit_price'];
        $stmtItem->execute([$orderId, $item['product_id'], $item['quantity'], $item['unit_price'], $subtotal]);
        
        // Decrease stock (real logic)
        $stmtStock = $pdo->prepare("UPDATE products SET stock = stock - ? WHERE id = ?");
        $stmtStock->execute([$item['quantity'], $item['product_id']]);
    }

    $pdo->commit();

    jsonResponse("success", [
        "order_id" => $orderId,
        "collection_code" => $collectionCode,
        "secure_qr_token" => $secureQrToken,
        "status" => "Pending"
    ], "Order created successfully");

} catch (PDOException $e) {
    $pdo->rollBack();
    jsonResponse("error", null, "Order creation failed: " . $e->getMessage());
}
?>
