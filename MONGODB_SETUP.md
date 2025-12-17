# MongoDB Setup Guide

## Quick Setup Options

### Option 1: MongoDB Atlas (Cloud - Recommended) ⭐

**Easiest and fastest way to get started!**

1. **Go to MongoDB Atlas:**
   - Visit: https://www.mongodb.com/cloud/atlas/register
   - Sign up for a free account (no credit card required)

2. **Create a Free Cluster:**
   - Click "Build a Database"
   - Choose "FREE" (M0) tier
   - Select a cloud provider and region (closest to you)
   - Click "Create"

3. **Create Database User:**
   - Go to "Database Access" → "Add New Database User"
   - Choose "Password" authentication
   - Username: `file-sharing-user` (or any username)
   - Password: Generate a strong password (save it!)
   - Database User Privileges: "Read and write to any database"
   - Click "Add User"

4. **Configure Network Access:**
   - Go to "Network Access" → "Add IP Address"
   - Click "Allow Access from Anywhere" (for development)
   - Or add your IP address
   - Click "Confirm"

5. **Get Connection String:**
   - Go to "Database" → "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - It looks like: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`

6. **Update .env file:**
   ```env
   MONGODB_URI=mongodb+srv://file-sharing-user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/file-sharing?retryWrites=true&w=majority
   ```
   Replace:
   - `file-sharing-user` with your username
   - `YOUR_PASSWORD` with your password
   - `cluster0.xxxxx.mongodb.net` with your cluster URL
   - Add `/file-sharing` before the `?` to specify database name

7. **Restart your backend server!**

---

### Option 2: Local MongoDB

**If you prefer to run MongoDB locally:**

1. **Download MongoDB:**
   - Visit: https://www.mongodb.com/try/download/community
   - Download MongoDB Community Server for Windows
   - Install it

2. **Start MongoDB Service:**
   ```powershell
   # Check if MongoDB service exists
   Get-Service MongoDB -ErrorAction SilentlyContinue
   
   # If service exists, start it
   Start-Service MongoDB
   
   # If service doesn't exist, start MongoDB manually
   mongod --dbpath "C:\data\db"
   ```

3. **Create data directory (if needed):**
   ```powershell
   New-Item -ItemType Directory -Path "C:\data\db" -Force
   ```

4. **Verify MongoDB is running:**
   ```powershell
   # Test connection
   mongosh
   # Or check if port 27017 is listening
   Test-NetConnection -ComputerName localhost -Port 27017
   ```

5. **Your .env should already be correct:**
   ```env
   MONGODB_URI=mongodb://localhost:27017/file-sharing
   ```

6. **Restart your backend server!**

---

## Verify Connection

After setting up MongoDB, restart your backend:

```powershell
cd E:\PROJECT\backend
npm run dev
```

You should see:
```
✅ MongoDB Connected: cluster0.xxxxx.mongodb.net
🚀 Server running on port 5000
```

If you see errors, check:
- MongoDB connection string is correct
- Password is URL-encoded (replace special characters with % encoding)
- Network access is configured (for Atlas)
- MongoDB service is running (for local)


