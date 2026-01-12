<?php
require_once '../../config/db.php';

try {
    $stmt = $pdo->query("SELECT id, name, slug, category, branding_color, logo_url, is_open FROM shops WHERE is_open = 1");
    $shops = $stmt->fetchAll();

    jsonResponse("success", $shops, "Shops retrieved successfully");

} catch (PDOException $e) {
    jsonResponse("error", null, "Failed to fetch shops: " . $e->getMessage());
}
?>
