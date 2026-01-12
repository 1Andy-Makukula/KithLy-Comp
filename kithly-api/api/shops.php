<?php
require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

try {
    $stmt = $pdo->query("SELECT * FROM shops WHERE verified_status = 1");
    $shops = $stmt->fetchAll();
    
    // Format shops to match frontend expectations
    $formattedShops = array_map(function($shop) {
        return [
            'id' => (int)$shop['id'],
            'name' => $shop['name'],
            'description' => $shop['description'] ?? '',
            'logoUrl' => $shop['logo_url'] ?? null,
            'bannerUrl' => $shop['banner_url'] ?? null,
            'location' => $shop['location'] ?? '',
            'phone' => $shop['phone'] ?? '',
            'email' => $shop['email'] ?? '',
            'category' => $shop['category'] ?? null,
            'rating' => isset($shop['rating']) ? (float)$shop['rating'] : null,
            'isVerified' => (bool)$shop['verified_status'],
            'createdAt' => $shop['created_at'] ?? null
        ];
    }, $shops);
    
    echo json_encode([
        'success' => true,
        'data' => $formattedShops,
        'message' => 'Shops retrieved successfully'
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database Error: ' . $e->getMessage()]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server Error: ' . $e->getMessage()]);
}
?>
