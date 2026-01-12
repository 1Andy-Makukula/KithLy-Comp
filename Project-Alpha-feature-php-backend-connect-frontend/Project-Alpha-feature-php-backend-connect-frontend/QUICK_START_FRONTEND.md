# 🚀 Quick Start Guide - KithLy Frontend

## ✅ Source Code Restored!

The frontend source code has been successfully copied from the zip archive to the project directory.

---

## 📁 Project Structure (Now Complete)

```
Project-Alpha-feature-php-backend-connect-frontend/
├── src/                    ✅ RESTORED
│   ├── App.tsx
│   ├── main.tsx
│   ├── components/
│   ├── pages/
│   ├── services/
│   └── types/
├── index.html              ✅ RESTORED
├── package.json            ✅ Ready
├── vite.config.ts          ✅ Ready
├── .env.local              ✅ CREATED (PHP Backend Config)
└── node_modules/           ✅ Installed
```

---

## 🔧 Environment Configuration

**`.env.local` has been created with:**

```env
VITE_API_URL=http://localhost/kithly-api/api
VITE_API_MODE=live
VITE_PAYMENT_MODE=simulation
```

This configures the frontend to communicate with your PHP backend!

---

## 🚀 How to Run the Frontend

### **Option 1: Using Git Bash (Recommended)**

Open **Git Bash** in the project directory and run:

```bash
npm run dev
```

### **Option 2: Using Command Prompt**

Open **CMD** (not PowerShell) in the project directory:

```cmd
npm run dev
```

### **Option 3: Using PowerShell (If Policy Allows)**

If you get a script execution error, run this first:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
npm run dev
```

### **Option 4: Fix PowerShell Permanently**

Run PowerShell as Administrator:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Then in your regular PowerShell:

```powershell
npm run dev
```

---

## ✅ After Running `npm run dev`

You should see:

```
VITE v7.2.7  ready in XXX ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

**Open your browser:** http://localhost:5173

---

## 🧪 Testing the Integration

### **1. Check Browser Console**

Open Developer Tools (F12) and look for API calls to:
- `http://localhost/kithly-api/api/shops.php`
- `http://localhost/kithly-api/api/products.php`

### **2. Verify XAMPP is Running**

Make sure:
- ✅ Apache is running (green in XAMPP)
- ✅ MySQL is running on port 3307 (green in XAMPP)

### **3. Test Backend Endpoints**

In a separate terminal/Git Bash:

```bash
# Test shops
curl http://localhost/kithly-api/api/shops.php

# Test products
curl "http://localhost/kithly-api/api/products.php?shop_id=1"
```

Both should return JSON with `{"success": true, ...}`

---

## 🐛 Troubleshooting

### **Issue: PowerShell Script Execution Error**
**Solution:** Use Git Bash or CMD instead, or run:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

### **Issue: Port 5173 Already in Use**
**Solution:** Kill the process or use a different port:
```bash
npm run dev -- --port 3000
```

### **Issue: Module Not Found Errors**
**Solution:** Reinstall dependencies:
```bash
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### **Issue: CORS Errors in Browser**
**Solution:** 
1. Verify XAMPP Apache is running
2. Check `C:\xampp\htdocs\KithLy\kithly-api\config\db.php` has `enable_cors()`
3. Restart Apache in XAMPP

### **Issue: API Returns 404**
**Solution:** Verify the path:
- Backend should be at: `C:\xampp\htdocs\KithLy\kithly-api\`
- Test in browser: `http://localhost/kithly-api/api/shops.php`

---

## 📊 Integration Status

| Component | Status | Location |
|-----------|--------|----------|
| **Frontend Source** | ✅ Restored | `/src` folder |
| **Backend API** | ✅ Ready | `C:\xampp\htdocs\KithLy\kithly-api` |
| **Environment Config** | ✅ Created | `.env.local` |
| **Dependencies** | ✅ Installed | `node_modules/` |
| **CORS** | ✅ Enabled | In `db.php` |

---

## 🎯 Next Steps

1. **Run the dev server** using Git Bash:
   ```bash
   npm run dev
   ```

2. **Open browser** at http://localhost:5173

3. **Check console** for API calls to PHP backend

4. **Test the flow:**
   - Browse shops
   - View products
   - Add to cart
   - Create order
   - See QR code with collection_token

---

## 📞 Need Help?

**Documentation:**
- `C:\xampp\htdocs\KithLy\FINAL_SUMMARY.md` - Complete integration summary
- `C:\xampp\htdocs\KithLy\COMMUNICATION_MAP.md` - API reference
- `C:\xampp\htdocs\KithLy\INTEGRATION_READY.md` - Testing guide

**Common Commands:**
```bash
# Install dependencies
npm install --legacy-peer-deps

# Run dev server
npm run dev

# Build for production
npm run build

# Test backend
curl http://localhost/kithly-api/api/shops.php
```

---

## ✨ You're Ready!

**Everything is now in place:**
- ✅ Frontend source code restored
- ✅ Backend aligned and updated
- ✅ Environment configured
- ✅ Dependencies installed

**Just run `npm run dev` in Git Bash and open http://localhost:5173!** 🚀
