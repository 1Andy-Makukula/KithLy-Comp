# 🔧 Missing Dependencies Fix

## Issue
The frontend is missing `react-leaflet` and `leaflet` packages needed for map functionality.

## Solution Options

### **Option 1: Install via Batch File** ⭐ EASIEST

1. **Double-click:** `install-leaflet.bat`
2. Wait for installation to complete
3. Run `npm run dev` again

---

### **Option 2: Use Git Bash** ⭐ RECOMMENDED

Open **Git Bash** in the project directory:

```bash
npm install leaflet react-leaflet @types/leaflet --legacy-peer-deps
```

Then run:
```bash
npm run dev
```

---

### **Option 3: Use CMD (Command Prompt)**

Open **CMD** (not PowerShell):

```cmd
npm install leaflet react-leaflet @types/leaflet --legacy-peer-deps
npm run dev
```

---

### **Option 4: Fix PowerShell** (One-time fix)

Run PowerShell **as Administrator**, then:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

After that, you can use PowerShell normally:

```powershell
npm install leaflet react-leaflet @types/leaflet --legacy-peer-deps
npm run dev
```

---

## After Installation

Once the packages are installed, start the dev server:

### **Using Git Bash:**
```bash
npm run dev
```

### **Using the batch file:**
Double-click `START_FRONTEND.bat`

---

## Expected Result

After installation, you should see:

```
VITE v7.2.7  ready in XXX ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

Open http://localhost:5173 in your browser!

---

## Still Having Issues?

### **If dependency conflicts persist:**

```bash
# Clean install
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
npm install leaflet react-leaflet @types/leaflet --legacy-peer-deps
npm run dev
```

### **If you don't need map functionality:**

Since this is a **pickup-only MVP**, you might not need the map features. I can remove the map dependencies if you prefer.

---

## Quick Commands Summary

```bash
# Install missing packages
npm install leaflet react-leaflet @types/leaflet --legacy-peer-deps

# Run dev server
npm run dev

# OR use batch file
# Just double-click: install-leaflet.bat
# Then double-click: START_FRONTEND.bat
```

---

## Why This Happened

The source code was in a zip file that included map components (`ShopMap.tsx`, `PinLocationPage.tsx`), but the dependencies weren't in the `package.json` file in the outer directory.

The fix installs these missing packages so the app can build successfully.

---

**After running the installation, try `npm run dev` again!** 🚀
