<?php
require_once '../../config/db.php';

$data = json_decode(file_get_contents("php://input"), true);

$token = $data['token'] ?? '';

if (empty($token)) {
    jsonResponse("error", null, "No QR token provided");
}

try {
    // 1. Lookup order by token
    $stmt = $pdo->prepare("SELECT * FROM orders WHERE secure_qr_token = ?");
    $stmt->execute([$token]);
    $order = $stmt->fetch();

    if (!$order) {
        jsonResponse("error", null, "Invalid QR Code");
    }

    // 2. Check status
    if ($order['status'] === 'Collected') {
        jsonResponse("error", null, "Order already collected");
    }

    // 3. Update status
    $updateStmt = $pdo->prepare("UPDATE orders SET status = 'Collected' WHERE id = ?");
    $updateStmt->execute([$order['id']]);

    jsonResponse("success", [
        "order_id" => $order['id'],
        "collection_code" => $order['collection_code'],
        "new_status" => "Collected"
    ], "Order verified and marked as collected");

} catch (PDOException $e) {
    jsonResponse("error", null, "Verification failed: " . $e->getMessage());
}
?>
