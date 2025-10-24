# Quick Start Guide

Get the CreditSea application running in 5 minutes!

## Prerequisites

- Node.js v20+ installed
- MongoDB running (local or Atlas)

## Setup Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Start MongoDB

**Local MongoDB:**
```bash
# macOS
brew services start mongodb-community

# Ubuntu/Debian
sudo systemctl start mongod

# Windows - Start MongoDB service
```

**OR use MongoDB Atlas** and get your connection string.

### 3. Configure Environment

The `.env` files are already set up for local development. If using MongoDB Atlas, update the connection string:

```bash
# Edit packages/server/.env (if needed)
MONGO_URI=your-mongodb-atlas-connection-string
```

### 4. Start the Application

```bash
npm run dev
```

This starts both the backend (port 4000) and frontend (port 5173).

### 5. Use the Application

1. Open http://localhost:5173 in your browser
2. Click "Register here" to create an account
3. Fill in your details and register
4. Upload the sample XML file from `wherever is the XML file`
5. View the processed credit report!

## What You Should See

- **Login/Register Page**: Clean authentication forms
- **Dashboard**: Upload card and recent reports list
- **Report Detail Page**:
  - Basic Details: Name, Mobile, PAN, Credit Score
  - Summary: Accounts, balances, enquiries
  - Accounts Table: All credit accounts with filters

## Test the API

### Register a User
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'
```

### Login
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

Save the token from the response!

### Upload XML
```bash
curl -X POST http://localhost:4000/api/upload \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "XML file Location"
```

## Run Tests

```bash
npm test
```

Expected: All tests pass ✅

## Troubleshooting

**Port already in use?**
- Change PORT in `packages/server/.env`

**MongoDB connection error?**
- Ensure MongoDB is running: `mongosh`
- Check MONGO_URI in `.env`

**Dependencies error?**
```bash
npm cache clean --force
rm -rf node_modules packages/*/node_modules
npm install
```

## Next Steps

- Explore the API documentation in `README.md`
- Check the acceptance criteria
- Review the code structure
- Run tests and see coverage

---

**Need help?** Check the main README.md for detailed documentation.

