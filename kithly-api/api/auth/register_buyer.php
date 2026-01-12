<?php
require_once '../../config/db.php';

$data = json_decode(file_get_contents("php://input"), true);

$email = $data['email'] ?? '';
$password = $data['password'] ?? '';
$fullName = $data['full_name'] ?? '';
$phone = $data['phone'] ?? '';

if (empty($email) || empty($password) || empty($fullName)) {
    jsonResponse("error", null, "Missing required fields");
}

if (strlen($password) < 8) {
    jsonResponse("error", null, "Password must be at least 8 characters");
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonResponse("error", null, "Invalid email format");
}

// Check if email already exists
$stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
$stmt->execute([$email]);
if ($stmt->fetch()) {
    jsonResponse("error", null, "Email already registered");
}

// Create user
$passwordHash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $pdo->prepare("INSERT INTO users (email, password_hash, role, full_name, phone) VALUES (?, ?, 'Buyer', ?, ?)");

try {
    $stmt->execute([$email, $passwordHash, $fullName, $phone]);
    jsonResponse("success", ["user_id" => $pdo->lastInsertId()], "Buyer registered successfully");
} catch (PDOException $e) {
    jsonResponse("error", null, "Registration failed: " . $e->getMessage());
}
?>
