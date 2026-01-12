<?php
require_once '../../config/db.php';

$data = json_decode(file_get_contents("php://input"), true);

$email = $data['email'] ?? '';
$password = $data['password'] ?? '';

if (empty($email) || empty($password)) {
    jsonResponse("error", null, "Missing email or password");
}

$stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch();

if ($user && password_verify($password, $user['password_hash'])) {
    // Remove password hash from response
    unset($user['password_hash']);

    $responseData = [
        "user" => $user,
        "shop" => null
    ];

    // If ShopOwner, fetch shop details
    if ($user['role'] === 'ShopOwner') {
        $stmtShop = $pdo->prepare("SELECT * FROM shops WHERE owner_id = ?");
        $stmtShop->execute([$user['id']]);
        $shop = $stmtShop->fetch();
        if ($shop) {
            $responseData['shop'] = $shop;
        }
    }

    jsonResponse("success", $responseData, "Login successful");
} else {
    jsonResponse("error", null, "Invalid credentials");
}
?>
