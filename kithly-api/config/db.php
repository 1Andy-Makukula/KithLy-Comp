<?php
// Centralized Database Connection
$host = 'localhost';
$db   = 'kithly';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

// Allow overriding via environment variables (good practice)
if (getenv('DB_HOST')) $host = getenv('DB_HOST');
if (getenv('DB_NAME')) $db = getenv('DB_NAME');
if (getenv('DB_USER')) $user = getenv('DB_USER');
if (getenv('DB_PASS')) $pass = getenv('DB_PASS');

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    // Return standard JSON error if DB connection fails
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Database connection failed: " . $e->getMessage(),
        "data" => null
    ]);
    exit();
}

function enable_cors() {
    header("Access-Control-Allow-Origin: http://localhost:5173");
    header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
    header("Access-Control-Allow-Credentials: true");

    if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
        http_response_code(200);
        exit();
    }
}

enable_cors();

function jsonResponse($status, $data = null, $message = "") {
    echo json_encode([
        "status" => $status,
        "data" => $data,
        "message" => $message
    ]);
    exit();
}
?>
