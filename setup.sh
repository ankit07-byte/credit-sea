#!/bin/bash

echo "========================================"
echo "CreditSea Application Setup"
echo "========================================"
echo ""

echo "[1/4] Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "Error: Failed to install dependencies"
    exit 1
fi
echo "Dependencies installed successfully!"
echo ""

echo "[2/4] Checking MongoDB..."
if command -v mongosh &> /dev/null; then
    if mongosh --eval "db.version()" &> /dev/null; then
        echo "MongoDB is accessible!"
    else
        echo "Warning: MongoDB is not running."
        echo "Please start MongoDB or use MongoDB Atlas."
    fi
else
    echo "Warning: MongoDB CLI not found."
    echo "Please ensure MongoDB is installed and running."
fi
echo ""

echo "[3/4] Creating necessary directories..."
mkdir -p packages/server/logs
echo "Directories created!"
echo ""

echo "[4/4] Setup Summary:"
echo "- Dependencies: Installed"
echo "- Server port: 4000"
echo "- Client port: 5173"
echo "- MongoDB URI: Check packages/server/.env"
echo ""

echo "========================================"
echo "Setup Complete!"
echo "========================================"
echo ""
echo "To start the application:"
echo "  npm run dev"
echo ""
echo "To run tests:"
echo "  npm test"
echo ""
echo "For more information, see README.md"
echo "========================================"

