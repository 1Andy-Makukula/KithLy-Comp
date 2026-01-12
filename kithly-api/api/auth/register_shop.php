<?php
require_once '../../config/db.php';

$data = json_decode(file_get_contents("php://input"), true);

$email = $data['email'] ?? '';
$password = $data['password'] ?? '';
$fullName = $data['full_name'] ?? '';
$phone = $data['phone'] ?? '';
$shopName = $data['shop_name'] ?? '';
$shopCategory = $data['shop_category'] ?? '';

if (empty($email) || empty($password) || empty($fullName) || empty($shopName)) {
    jsonResponse("error", null, "Missing required fields");
}

if (strlen($password) < 8) {
    jsonResponse("error", null, "Password must be at least 8 characters");
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonResponse("error", null, "Invalid email format");
}

// Transaction for atomic user + shop creation
$pdo->beginTransaction();

try {
    // Check if email already exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        $pdo->rollBack();
        jsonResponse("error", null, "Email already registered");
    }

    // 1. Create User (ShopOwner)
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare("INSERT INTO users (email, password_hash, role, full_name, phone) VALUES (?, ?, 'ShopOwner', ?, ?)");
    $stmt->execute([$email, $passwordHash, $fullName, $phone]);
    $userId = $pdo->lastInsertId();

    // 2. Create Shop
    // Generate slug from shop name
    $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $shopName)));
    // Ensure slug uniqueness (simple logic: append timestamp if exists, or just fail for MVP)
    // For MVP, if duplicate slug, let it fail or handle simply.
    // Better: let the DB unique constraint handle it and catch exception

    $stmt = $pdo->prepare("INSERT INTO shops (owner_id, name, slug, category, is_open) VALUES (?, ?, ?, ?, 1)");
    $stmt->execute([$userId, $shopName, $slug, $shopCategory]);
    $shopId = $pdo->lastInsertId();

    $pdo->commit();

    jsonResponse("success", [
        "user_id" => $userId,
        "shop_id" => $shopId,
        "shop_slug" => $slug
    ], "Shop owner registered and shop created successfully");

} catch (PDOException $e) {
    $pdo->rollBack();
    // Handle duplicate slug specifically if needed
    if (strpos($e->getMessage(), "Duplicate entry") !== false && strpos($e->getMessage(), "slug") !== false) {
         jsonResponse("error", null, "Shop name already taken (slug collision)");
    }
    jsonResponse("error", null, "Registration failed: " . $e->getMessage());
}
?>
