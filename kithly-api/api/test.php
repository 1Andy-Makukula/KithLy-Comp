<?php
/**
 * Test Endpoint - Verify CORS and PHP Backend Connection
 * 
 * SETUP:
 * 1. Copy this file to: C:\xampp\htdocs\kithly-api\api\test.php
 * 2. Ensure XAMPP Apache is running
 * 3. Test in browser: http://localhost/kithly-api/api/test.php
 * 4. Test from React: See instructions below
 */

// CORS Headers - MUST be at the very top, before any other output
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=UTF-8');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Test response
http_response_code(200);
echo json_encode([
    'success' => true,
    'message' => '🎉 CORS is working! PHP backend is connected.',
    'timestamp' => date('Y-m-d H:i:s'),
    'method' => $_SERVER['REQUEST_METHOD'],
    'php_version' => phpversion(),
    'server_software' => $_SERVER['SERVER_SOFTWARE'] ?? 'Unknown'
]);

/**
 * TO TEST THIS FILE:
 * 
 * 1. In Browser:
 *    http://localhost/kithly-api/api/test.php
 *    Should show JSON response
 * 
 * 2. From React Console (F12):
 *    fetch('http://localhost/kithly-api/api/test.php')
 *      .then(r => r.json())
 *      .then(data => console.log(data));
 * 
 * 3. Using the API service:
 *    import { httpClient } from './src/services/api/httpClient';
 *    const response = await httpClient.get('/test.php', { requiresAuth: false });
 *    console.log(response);
 */
?>
