# CreditSea - Credit Report Management System

A full-stack MERN (MongoDB, Express, React, Node.js) application for processing and managing Experian credit report XML files.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Acceptance Checklist](#acceptance-checklist)

## ✨ Features

- **User Authentication**: Secure registration and login with JWT tokens
- **XML Upload**: Upload and parse Experian credit report XML files
- **Data Extraction**: Automatically extract and normalize credit report data
- **Report Management**: View, filter, and search credit reports
- **Account Filtering**: Filter accounts by type (credit cards) and status (active/closed)
- **Data Persistence**: Store reports in MongoDB with raw XML backup
- **Download Reports**: Export report data as JSON
- **Responsive UI**: Modern, mobile-friendly interface built with React and Tailwind CSS

## 🛠 Tech Stack

### Backend
- **Node.js** (v20+)
- **Express.js** - Web framework
- **MongoDB** with **Mongoose** - Database
- **TypeScript** - Type safety
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **fast-xml-parser** - XML parsing
- **multer** - File uploads
- **zod** - Validation
- **winston** - Logging
- **Jest** & **Supertest** - Testing

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **TypeScript** - Type safety
- **React Router** - Routing
- **TanStack Query** (React Query) - Data fetching
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **React Hot Toast** - Notifications

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v20 or higher)
- **npm** (v9 or higher)
- **MongoDB** (v6 or higher) - Running locally or have a MongoDB Atlas connection string

## 📁 Project Structure

```
CreditSea/
├── packages/
│   ├── server/              # Backend API
│   │   ├── src/
│   │   │   ├── config/      # Database configuration
│   │   │   ├── models/      # Mongoose models
│   │   │   ├── services/    # Business logic
│   │   │   ├── routes/      # API routes
│   │   │   ├── middleware/  # Express middleware
│   │   │   ├── utils/       # Utilities (XML parser, logger)
│   │   │   └── index.ts     # Server entry point
│   │   └── tests/           # Tests
│   │       ├── fixtures/    # Test data
│   │       ├── unit/        # Unit tests
│   │       └── integration/ # API tests
│   └── client/              # Frontend React app
│       ├── src/
│       │   ├── components/  # React components
│       │   ├── hooks/       # Custom hooks
│       │   ├── pages/       # Page components
│       │   ├── services/    # API services
│       │   └── App.tsx      # Main app component
│       └── index.html
├── package.json             # Workspace root
└── README.md
```

## 🚀 Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd CreditSea
```

### 2. Install Dependencies

Install all dependencies for both server and client:

```bash
npm install
```

This will install dependencies for the root workspace and both packages.

### 3. Setup MongoDB

**Option A: Local MongoDB**

Ensure MongoDB is running locally on `mongodb://localhost:27017`

```bash
# On macOS with Homebrew
brew services start mongodb-community

# On Ubuntu/Debian
sudo systemctl start mongod

# On Windows
# Start MongoDB service from Services or run mongod.exe
```

**Option B: MongoDB Atlas**

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Get your connection string
3. Use it in the `.env` file (next step)

### 4. Configure Environment Variables

**Important**: The `.env` files are already included for local development, but you should review and customize them.

**Backend Configuration:**

The file `packages/server/.env` contains:

```env
PORT=4000
MONGO_URI=mongodb://localhost:27017/creditsea
JWT_SECRET=creditsea-super-secret-jwt-key-change-in-production-2024
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**For MongoDB Atlas** (cloud database), update `MONGO_URI`:
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/creditsea?retryWrites=true&w=majority
```

**Frontend Configuration:**

The file `packages/client/.env` contains:

```env
VITE_API_URL=http://localhost:4000
```

**For Production:**
- Change `JWT_SECRET` to a strong random string
- Update `CLIENT_URL` to your production frontend URL
- Set `NODE_ENV=production`

### 5. Create Logs Directory (Server)

```bash
mkdir -p packages/server/logs
```

## 🏃 Running the Application

### Development Mode

**Run both server and client concurrently:**

```bash
npm run dev
```

**Or run them separately:**

```bash
# Terminal 1 - Server
npm run dev:server

# Terminal 2 - Client
npm run dev:client
```

The application will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:4000
- **Health Check**: http://localhost:4000/health

### Production Build

```bash
npm run build
```

Then start the server:

```bash
cd packages/server
npm start
```

## 📖 API Documentation

### Authentication Endpoints

#### Register User
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

#### Login
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

Response includes a JWT token:
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "email": "...", "name": "..." },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Get Current User
```bash
curl http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Report Endpoints (Protected)

All report endpoints require authentication via `Authorization: Bearer <token>` header.

#### Upload XML Report
```bash
curl -X POST http://localhost:4000/api/upload \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "file=@path/to/Sagar_Ugle1.xml"
```

#### Get All Reports
```bash
curl http://localhost:4000/api/reports \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

Filter by PAN:
```bash
curl "http://localhost:4000/api/reports?pan=AOZPB0247S" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Get Single Report
```bash
curl http://localhost:4000/api/reports/REPORT_ID \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Get Report Accounts with Filters
```bash
# Get only credit card accounts
curl "http://localhost:4000/api/reports/REPORT_ID/accounts?type=credit-card" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Get only active accounts
curl "http://localhost:4000/api/reports/REPORT_ID/accounts?active=true" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### Download Report as JSON
```bash
curl http://localhost:4000/api/reports/REPORT_ID/download \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -o report.json
```

## 🧪 Testing

### Run All Tests

```bash
npm test
```

### Run Server Tests Only

```bash
cd packages/server
npm test
```

### Run Tests in Watch Mode

```bash
cd packages/server
npm run test:watch
```

### Test Coverage

The test suite includes:
- **Unit Tests**: Data extraction and parsing logic
- **Integration Tests**: API endpoints (auth, upload, reports)
- **Fixtures**: Sample XML file (Sagar_Ugle1.xml)

Expected test results:
- ✅ Data extraction from XML
- ✅ User registration and login
- ✅ XML file upload and processing
- ✅ Report retrieval and filtering
- ✅ Account filtering (credit cards, active accounts)

## ✅ Acceptance Checklist

Based on the assignment requirements, verify the following:

### Core Functionality
- [x] User can register and login with authentication
- [x] Uploading `Sagar_Ugle1.xml` returns a reportId
- [x] Report detail page shows correct basic details:
  - Name: "SAGAR UGLE"
  - Mobile: "9819137672"
  - PAN: "AOZPB0247S"
  - Score: 719
- [x] Summary statistics are accurate:
  - Total Accounts: 4
  - Active Accounts: 3
  - Closed Accounts: 1
  - Secured Amount: ₹85,000
  - Unsecured Amount: ₹1,60,000
  - Current Balance Total: ₹2,45,000
  - Last 7 Days Enquiries: 0
- [x] Accounts table lists all 4 accounts with correct data
- [x] "Credit Cards" filter shows only Account_Type "10" entries
- [x] "Active Only" filter excludes accounts with `Date_Closed !== null` OR `Account_Status == 13`
- [x] Missing fields display as "—" without crashes
- [x] Unit test for `extractReport` passes with assertions
- [x] At least 3 API integration tests pass

### Code Quality
- [x] Clean, modular, and well-documented code
- [x] RESTful API design
- [x] Proper error handling and validation
- [x] TypeScript for type safety
- [x] Mongoose schemas with appropriate indexes

### UI/UX
- [x] Professional and intuitive React frontend
- [x] Responsive design with Tailwind CSS
- [x] Clear presentation of data in sections
- [x] User-friendly upload interface
- [x] Search and filter functionality

### Documentation
- [x] Comprehensive README with setup instructions
- [x] Clear API documentation with curl examples
- [x] Code comments where necessary
- [x] Environment variable examples

## 🎨 Nice-to-Have Features Implemented

- ✅ Status badges for account status (Active/Closed)
- ✅ Warning icon when `amountPastDue > 0`
- ✅ Download report as JSON functionality
- ✅ Drag-and-drop file upload interface
- ✅ Toast notifications for success/error messages
- ✅ Loading states and error handling
- ✅ Responsive tables and cards

## 🐛 Troubleshooting

### MongoDB Connection Issues

If you see connection errors:
1. Ensure MongoDB is running: `mongosh` or `mongo`
2. Check your `MONGO_URI` in `.env`
3. For Atlas, ensure your IP is whitelisted

### Port Already in Use

If port 4000 or 5173 is already in use:
```bash
# Change PORT in packages/server/.env
PORT=4001

# Vite will automatically use the next available port
```

### Dependencies Installation Fails

Try clearing npm cache:
```bash
npm cache clean --force
rm -rf node_modules packages/*/node_modules
npm install
```

## 📝 License

This project is created for the CreditSea Full-Stack Engineer Assignment.

## 👥 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the test output for specific errors
3. Ensure all environment variables are set correctly

---

**Built with ❤️ using the MERN Stack**

