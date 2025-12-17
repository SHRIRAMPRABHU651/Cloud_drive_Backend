# File Sharing System - Backend

A production-ready Node.js/Express backend for a Google Drive-like file sharing system with secure authentication, file upload, and sharing capabilities.

## 🚀 Tech Stack

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (JSON Web Tokens)
- **File Upload:** Multer
- **Validation:** express-validator
- **Security:** bcryptjs for password hashing

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── db.js          # MongoDB connection
│   │   └── env.js         # Environment configuration
│   ├── models/
│   │   ├── User.model.js  # User schema
│   │   ├── File.model.js  # File metadata schema
│   │   └── Share.model.js # File sharing schema
│   ├── routes/
│   │   ├── auth.routes.js # Authentication endpoints
│   │   ├── file.routes.js # File management endpoints
│   │   └── share.routes.js # File sharing endpoints
│   ├── controllers/
│   │   ├── auth.controller.js # Auth business logic
│   │   ├── file.controller.js # File operations
│   │   └── share.controller.js # Sharing operations
│   ├── middlewares/
│   │   ├── auth.middleware.js # JWT verification
│   │   ├── upload.middleware.js # File upload handling
│   │   └── validate.middleware.js # Request validation
│   ├── utils/
│   │   ├── generateShareToken.js # Token generation
│   │   └── fileValidation.js # File validation utilities
│   ├── app.js             # Express app configuration
│   └── server.js          # Server entry point
├── uploads/               # File storage directory (created automatically)
├── package.json
└── README.md
```

## 🔐 Security Features

- **JWT Authentication:** All protected routes require valid JWT token
- **Password Hashing:** bcrypt with salt rounds of 12
- **File Type Validation:** Only allowed MIME types accepted
- **File Size Limits:** Configurable maximum file size
- **Executable Blocking:** Dangerous file types are rejected
- **Access Control:** File owners control sharing permissions
- **Token Expiration:** Share links can have expiration dates

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

## 🛠️ Installation

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create `.env` file:**
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables:**
   
   **Quick Setup:** Run the setup script:
   ```bash
   # On Unix/Mac
   bash ../setup-env.sh
   
   # On Windows
   ..\setup-env.bat
   ```
   
   Or manually create `.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/file-sharing
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   MAX_FILE_SIZE=10485760
   ALLOWED_MIME_TYPES=application/pdf,image/jpeg,image/png,image/gif,image/webp,text/csv,text/plain
   # Multiple origins supported (comma-separated)
   FRONTEND_URL=http://localhost:5173,http://localhost:3000
   ```

## 🚀 Running the Server

### Development Mode
```bash
npm run dev
```
Uses nodemon for auto-restart on file changes.

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000` (or your configured PORT).

## 📡 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }
  ```

- `POST /api/auth/login` - Login user
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```

### Files

- `POST /api/files/upload` - Upload file(s) (multipart/form-data)
  - Requires: Authentication
  - Body: `files` (array of files)
  - Max: 10 files per request

- `GET /api/files/my` - Get user's files
  - Requires: Authentication

- `GET /api/files/:id` - Get file metadata
  - Requires: Authentication + File access

- `GET /api/files/download/:id` - Download file
  - Requires: Authentication + File access

### Sharing

- `POST /api/share/user` - Share file with user
  ```json
  {
    "fileId": "file_id_here",
    "sharedWithEmail": "user@example.com"
  }
  ```
  - Requires: Authentication + File ownership

- `POST /api/share/link` - Generate shareable link
  ```json
  {
    "fileId": "file_id_here",
    "expiresAt": "2024-12-31T23:59:59Z" // Optional
  }
  ```
  - Requires: Authentication + File ownership

- `GET /api/share/access/:token` - Access file via share token
  - Requires: Authentication + Valid token

- `GET /api/share/shared-with-me` - Get files shared with current user
  - Requires: Authentication

## 🔒 Authorization Rules

1. **File Ownership:**
   - Only file owners can share files
   - Only file owners can generate share links
   - Only file owners can revoke access

2. **File Access:**
   - File owners have full access
   - Users with direct shares can view/download
   - Users with valid share tokens can access (must be authenticated)

3. **Security:**
   - No public file access (all requests require authentication)
   - Share tokens are cryptographically secure (32-byte random)
   - Expired share links are automatically invalidated

## 📦 File Storage

Files are stored in a structured directory:
```
uploads/
  └── {userId}/
      └── {fileId}/
          └── {filename}
```

This structure:
- Isolates user files
- Prevents filename conflicts
- Makes cleanup easier

## 🧪 Testing

Test the API using tools like:
- Postman
- cURL
- Thunder Client (VS Code extension)

Example cURL command:
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## 🌐 Deployment

### New: Improved CORS Configuration ✨

The backend now supports **multiple origins** with enhanced security:

**Development Mode** (`NODE_ENV=development`):
- ✅ Allows ALL origins for easy development
- ✅ No CORS errors during local development

**Production Mode** (`NODE_ENV=production`):
- ✅ Only allows origins specified in `FRONTEND_URL`
- ✅ Secure by default
- ✅ Supports multiple domains (comma-separated)

**Example:**
```env
# Multiple production domains
FRONTEND_URL=https://mydrive.com,https://www.mydrive.com,https://app.mydrive.com
```

### Environment Variables for Production

1. **MongoDB Atlas:**
   - Create cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Get connection string
   - Update `MONGODB_URI`

2. **JWT Secret:**
   - Generate strong secret: `openssl rand -base64 32`
   - Update `JWT_SECRET`

3. **CORS:**
   - Update `FRONTEND_URL` with ALL frontend URLs (comma-separated)
   - Set `NODE_ENV=production`

### Quick Deployment Guide

📖 **See `DEPLOYMENT_GUIDE.md` for complete instructions**

### Deployment Platforms

- **Render:** Connect GitHub repo, set environment variables
- **Railway:** Similar to Render  
- **Heroku:** Use Heroku CLI or dashboard
- **Vercel:** Serverless functions (with limitations)

### Important Production Notes

- ✅ Never commit `.env` file
- ✅ Use strong JWT secret (32+ characters)
- ✅ Enable HTTPS
- ✅ Add ALL frontend URLs to `FRONTEND_URL`
- ✅ Set `NODE_ENV=production`
- ✅ Monitor file storage usage
- ✅ Set up database backups

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Verify MongoDB is running
- Check connection string format
- Ensure network access (for Atlas)

### File Upload Fails
- Check file size limits
- Verify file type is allowed
- Ensure `uploads/` directory is writable

### Authentication Errors
- Verify JWT_SECRET is set
- Check token expiration
- Ensure Authorization header format: `Bearer <token>`

## 📝 License

ISC

## 👤 Author

Built as a production-ready MERN stack file sharing system.


