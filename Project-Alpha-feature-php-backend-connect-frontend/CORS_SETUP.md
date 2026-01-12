# 🔧 CORS Setup & Testing Guide

## ⚠️ You're Getting CORS Errors - Here's Why

The React frontend (running on `http://localhost:5173`) is correctly trying to call your PHP backend (on `http://localhost`), but the browser is blocking it because:

1. **Different origins** (port 5173 vs port 80)
2. **PHP backend is missing CORS headers**

This is **EXPECTED** since we just set up the frontend but haven't created the PHP endpoints yet.

---

## ✅ Quick Fix - 3 Steps

### **Step 1: Verify XAMPP is Running**

1. Open **XAMPP Control Panel**
2. Ensure **Apache** is started (green)
3. Ensure **MySQL** is started (green) on port **3307**

---

### **Step 2: Create Test Endpoint**

**Copy this file:**
```
php-templates/test.php
```

**To this location:**
```
C:\xampp\htdocs\kithly-api\api\test.php
```

**Manual steps:**
1. Open File Explorer
2. Navigate to `C:\xampp\htdocs\`
3. Create folder structure: `kithly-api\api\`
4. Copy `test.php` from `php-templates` folder
5. Paste into `C:\xampp\htdocs\kithly-api\api\`

---

### **Step 3: Test the Connection**

#### **Test 1: Direct Browser Test**
Open in browser:
```
http://localhost/kithly-api/api/test.php
```

**Expected result:**
```json
{
  "success": true,
  "message": "🎉 CORS is working! PHP backend is connected.",
  "timestamp": "2026-01-08 01:41:31",
  "method": "GET",
  "php_version": "8.x.x"
}
```

---

#### **Test 2: From React (Browser Console)**
With your React app running (`npm run dev`), open browser console (F12) and run:

```javascript
fetch('http://localhost/kithly-api/api/test.php')
  .then(r => r.json())
  .then(data => console.log('✅ Connection works!', data))
  .catch(err => console.error('❌ Still blocked:', err));
```

**If you see `✅ Connection works!`** → CORS is fixed!  
**If you see `❌ Still blocked:`** → Continue to troubleshooting below

---

#### **Test 3: Using Frontend API Service**

In browser console:
```javascript
import { httpClient } from './src/services/api/httpClient';
const response = await httpClient.get('/test.php', { requiresAuth: false });
console.log(response);
```

---

## 🔍 Troubleshooting

### **Error 1: "Failed to fetch" or "net::ERR_CONNECTION_REFUSED"**
**Cause:** Apache is not running  
**Fix:**
1. Open XAMPP Control Panel
2. Click "Start" on Apache
3. Verify it turns green

---

### **Error 2: "404 Not Found"**
**Cause:** File path is wrong  
**Fix:**
1. Verify file exists at: `C:\xampp\htdocs\kithly-api\api\test.php`
2. Check the URL: `http://localhost/kithly-api/api/test.php` (no typos)
3. Try: `http://127.0.0.1/kithly-api/api/test.php`

---

### **Error 3: Still getting CORS error**
**Cause:** CORS headers not working  
**Fix:**

Check if file has any output before `<?php`:
```php
<?php  // ← Must be the FIRST line, no spaces before
// CORS headers must come IMMEDIATELY after
header('Access-Control-Allow-Origin: http://localhost:5173');
```

**Common mistakes:**
- ❌ Spaces or BOM before `<?php`
- ❌ Headers after `echo` or any output
- ❌ Missing `exit()` in OPTIONS handler

---

### **Error 4: "Access-Control-Allow-Origin: *" shows in Network tab but still blocked**
**Cause:** Preflight OPTIONS request failing  
**Fix:**

Ensure OPTIONS handler is included:
```php
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();  // ← IMPORTANT
}
```

---

## 📋 CORS Headers Checklist

Every PHP file **MUST** have these headers at the top:

```php
<?php
// 1. Allow requests from React dev server
header('Access-Control-Allow-Origin: http://localhost:5173');

// 2. Allow HTTP methods
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');

// 3. Allow these headers in requests
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

// 4. Allow cookies/credentials
header('Access-Control-Allow-Credentials: true');

// 5. Set response type
header('Content-Type: application/json; charset=UTF-8');

// 6. Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Your code here...
?>
```

---

## 🎯 Using the CORS Helper

To avoid repeating CORS headers in every file:

**Step 1:** Copy `cors.php` to `C:\xampp\htdocs\kithly-api\api\cors.php`

**Step 2:** Include it at the top of each endpoint:
```php
<?php
require_once __DIR__ . '/cors.php';

// Your endpoint code here...
?>
```

---

## 🧪 Verify It's Working

Once CORS is fixed, you should see in Chrome DevTools:

**Network Tab:**
1. Click on the request
2. Go to "Headers" tab
3. Under "Response Headers", you should see:
   ```
   Access-Control-Allow-Origin: http://localhost:5173
   Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
   Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With
   Content-Type: application/json; charset=UTF-8
   ```

**Console:**
- No CORS errors
- Successful API response logged

---

## 📂 File Locations

```
Project Root/
└── php-templates/
    ├── cors.php .............. CORS helper (reusable)
    └── test.php .............. Test endpoint

Copy to XAMPP:
C:\xampp\htdocs\kithly-api\api\
    ├── cors.php .............. Paste here
    └── test.php .............. Paste here
```

---

## 🚀 Next Steps After CORS Works

Once the test endpoint works:

1. ✅ CORS is fixed
2. ✅ Communication verified
3. ⏭️ Implement actual endpoints from `QUICK_START.md`
4. ⏭️ Add `require_once 'cors.php';` to each new file

---

## 💡 Production Note

**For production deployment**, change CORS origin:

```php
// Development (current)
header('Access-Control-Allow-Origin: http://localhost:5173');

// Production (update when deployed)
header('Access-Control-Allow-Origin: https://your-production-domain.com');
```

---

## 🆘 Still Stuck?

**Check these:**
1. ✅ XAMPP Apache is running (green in control panel)
2. ✅ File exists at `C:\xampp\htdocs\kithly-api\api\test.php`
3. ✅ No spaces before `<?php` in test.php
4. ✅ Browser shows JSON when visiting URL directly
5. ✅ React dev server is running on port 5173

**If all above are ✅ and still failing:**
- Clear browser cache (Ctrl+Shift+Delete)
- Try incognito mode
- Restart Apache in XAMPP
- Check Windows Firewall isn't blocking port 80

---

**Once test.php works, CORS is fixed and you're ready to build your actual endpoints! 🎉**
