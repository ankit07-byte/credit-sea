# Environment Variables Setup Guide

This guide explains how to configure the environment variables for the CreditSea application.

## Overview

The application uses environment variables for configuration in two places:
- **Backend** (`packages/server/.env`)
- **Frontend** (`packages/client/.env`)

## Quick Setup (Default Configuration)

The `.env` files are already included in the repository with default values for local development. You can start the application immediately without any changes if you're using local MongoDB.

## Backend Configuration (`packages/server/.env`)

### Current Default Values

```env
PORT=4000
MONGO_URI=mongodb://localhost:27017/creditsea
JWT_SECRET=creditsea-super-secret-jwt-key-change-in-production-2024
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Variable Descriptions

#### `PORT` (Optional)
- **Description**: The port number on which the backend server will run
- **Default**: `4000`
- **When to change**: If port 4000 is already in use on your system
- **Example**: `PORT=5000`

#### `MONGO_URI` (Required)
- **Description**: MongoDB connection string
- **Default**: `mongodb://localhost:27017/creditsea` (local MongoDB)

**Option 1: Local MongoDB**
```env
MONGO_URI=mongodb://localhost:27017/creditsea
```
- Requires MongoDB installed and running locally
- Database name: `creditsea`

**Option 2: MongoDB Atlas (Cloud)**
```env
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/creditsea?retryWrites=true&w=majority
```
- Replace `username` with your MongoDB Atlas username
- Replace `password` with your MongoDB Atlas password
- Replace `cluster0.xxxxx` with your cluster address
- Database name: `creditsea`

**How to get MongoDB Atlas connection string:**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Create a new cluster (free tier available)
4. Click "Connect" on your cluster
5. Choose "Connect your application"
6. Copy the connection string
7. Replace `<password>` with your database user password

#### `JWT_SECRET` (Required)
- **Description**: Secret key used to sign JWT tokens for authentication
- **Default**: `creditsea-super-secret-jwt-key-change-in-production-2024`
- **Security**: 
  - ⚠️ **MUST be changed in production**
  - Should be a long, random string
  - Never share or commit this to public repositories
  
**Generate a secure secret:**
```bash
# Option 1: Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Option 2: Using OpenSSL
openssl rand -hex 32

# Option 3: Online generator
# Visit: https://randomkeygen.com/
```

**Example**:
```env
JWT_SECRET=a3f8b9e2c1d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0
```

#### `CLIENT_URL` (Required)
- **Description**: Frontend application URL (used for CORS configuration)
- **Default**: `http://localhost:5173`
- **When to change**: When deploying to production or using a different frontend URL

**Examples**:
```env
# Local development (default)
CLIENT_URL=http://localhost:5173

# Production
CLIENT_URL=https://creditsea.yourdomain.com

# Different local port
CLIENT_URL=http://localhost:3000
```

#### `NODE_ENV` (Optional)
- **Description**: Application environment mode
- **Default**: `development`
- **Values**: 
  - `development` - Development mode (verbose logging, detailed errors)
  - `production` - Production mode (minimal logging, secure errors)
  - `test` - Test mode (for automated tests)

## Frontend Configuration (`packages/client/.env`)

### Current Default Values

```env
VITE_API_URL=http://localhost:4000
```

### Variable Descriptions

#### `VITE_API_URL` (Required)
- **Description**: Backend API base URL
- **Default**: `http://localhost:4000`
- **When to change**: When backend runs on a different URL/port or in production

**Examples**:
```env
# Local development (default)
VITE_API_URL=http://localhost:4000

# Different local port
VITE_API_URL=http://localhost:5000

# Production
VITE_API_URL=https://api.creditsea.yourdomain.com

# Same domain API (production)
VITE_API_URL=https://yourdomain.com/api
```

**Note**: Vite requires environment variables to be prefixed with `VITE_` to be accessible in the frontend.

## Setup Scenarios

### Scenario 1: Local Development (Default)

**No changes needed!** The default configuration works out of the box.

**Requirements**:
- MongoDB running locally on default port (27017)

**Start MongoDB**:
```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu/Debian
sudo systemctl start mongod

# Windows
# Start MongoDB service from Services
```

**Start Application**:
```bash
npm run dev
```

### Scenario 2: MongoDB Atlas (Cloud Database)

**Recommended for**:
- Users without local MongoDB
- Testing from multiple devices
- Cloud deployment

**Steps**:
1. Create MongoDB Atlas account and cluster
2. Get connection string
3. Update `packages/server/.env`:
   ```env
   MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/creditsea?retryWrites=true&w=majority
   ```
4. Start application: `npm run dev`

### Scenario 3: Custom Ports

**When**: Ports 4000 or 5173 are already in use

**Backend** (`packages/server/.env`):
```env
PORT=5000
```

**Frontend** (`packages/client/.env`):
```env
VITE_API_URL=http://localhost:5000
```

**Note**: Frontend will automatically use the next available port if 5173 is taken.

### Scenario 4: Production Deployment

**Backend** (`packages/server/.env`):
```env
PORT=4000
MONGO_URI=mongodb+srv://prod_user:secure_pass@prod-cluster.mongodb.net/creditsea?retryWrites=true&w=majority
JWT_SECRET=<strong-random-64-character-string>
CLIENT_URL=https://creditsea.yourdomain.com
NODE_ENV=production
```

**Frontend** (`packages/client/.env`):
```env
VITE_API_URL=https://api.yourdomain.com
```

**Additional Production Steps**:
- Use HTTPS for all connections
- Enable MongoDB IP whitelisting
- Set up proper CORS policies
- Use environment-specific secrets management
- Enable MongoDB authentication
- Set up monitoring and logging

## Security Best Practices

### ✅ DO:
- ✅ Use strong, random JWT secrets (minimum 32 characters)
- ✅ Use environment-specific `.env` files
- ✅ Keep `.env` files in `.gitignore`
- ✅ Rotate secrets regularly in production
- ✅ Use MongoDB Atlas network access controls
- ✅ Enable MongoDB authentication
- ✅ Use HTTPS in production
- ✅ Store production secrets in secure vaults (AWS Secrets Manager, HashiCorp Vault, etc.)

### ❌ DON'T:
- ❌ Commit `.env` files to version control
- ❌ Use weak or default passwords
- ❌ Share secrets in public channels
- ❌ Use the same secrets across environments
- ❌ Store secrets in plain text files in production
- ❌ Use `0.0.0.0/0` IP whitelist in production MongoDB

## Troubleshooting

### Issue: "MongooseError: `uri` parameter must be a string"

**Solution**: Check that `MONGO_URI` is set correctly in `packages/server/.env`

### Issue: "MongooseServerSelectionError: connect ECONNREFUSED"

**Causes**:
1. MongoDB not running locally
2. Wrong connection string
3. Network/firewall issues

**Solutions**:
- Start MongoDB: `brew services start mongodb-community` (macOS)
- Verify connection string
- Check MongoDB Atlas IP whitelist

### Issue: "CORS error" or "Access-Control-Allow-Origin"

**Solution**: Ensure `CLIENT_URL` in backend `.env` matches your frontend URL

### Issue: "JWT malformed" or authentication errors

**Solution**: Ensure `JWT_SECRET` is set and is a string (not empty)

### Issue: Frontend can't connect to backend

**Solution**: 
- Check `VITE_API_URL` in `packages/client/.env`
- Verify backend is running on the specified port
- Check for CORS configuration

## Verifying Configuration

### Check Backend Configuration:
```bash
cd packages/server
cat .env
```

### Check Frontend Configuration:
```bash
cd packages/client
cat .env
```

### Test MongoDB Connection:
```bash
# If using local MongoDB
mongosh

# If using MongoDB Atlas
mongosh "your-connection-string"
```

### Test Backend:
```bash
curl http://localhost:4000/health
```
Expected response: `{"success":true,"message":"Server is running",...}`

### Test Frontend Access to Backend:
Open browser console at `http://localhost:5173` and check for connection errors.

## Template Files

The repository includes `.env.example` files as templates:
- `packages/server/.env.example` - Backend template
- `packages/client/.env.example` - Frontend template

You can copy these as starting points:
```bash
# Backup current .env
cp packages/server/.env packages/server/.env.backup

# Use example as template
cp packages/server/.env.example packages/server/.env
```

## Summary

For **quick local development**:
1. Ensure MongoDB is running locally
2. No .env changes needed
3. Run `npm run dev`

For **MongoDB Atlas**:
1. Get connection string from Atlas
2. Update `MONGO_URI` in `packages/server/.env`
3. Run `npm run dev`

For **production**:
1. Use strong `JWT_SECRET`
2. Update all URLs to production domains
3. Set `NODE_ENV=production`
4. Use secure secret management
5. Enable HTTPS

---

**Need Help?** Check `README.md` for comprehensive setup instructions or `QUICKSTART.md` for a quick start guide.

