<?php
require_once '../../config/db.php';

$id = $_GET['id'] ?? null;

if (!$id) {
    jsonResponse("error", null, "Shop ID is required");
}

try {
    $stmt = $pdo->prepare("SELECT id, name, slug, category, branding_color, logo_url, is_open FROM shops WHERE id = ?");
    $stmt->execute([$id]);
    $shop = $stmt->fetch();

    if (!$shop) {
        jsonResponse("error", null, "Shop not found");
    }

    // Fetch products for the shop
    $stmtProducts = $pdo->prepare("SELECT id, name, description, price, image_url, stock FROM products WHERE shop_id = ? AND is_active = 1");
    $stmtProducts->execute([$id]);
    $products = $stmtProducts->fetchAll();

    $shop['products'] = $products;

    jsonResponse("success", $shop, "Shop details retrieved successfully");

} catch (PDOException $e) {
    jsonResponse("error", null, "Failed to fetch shop details: " . $e->getMessage());
}
?>
