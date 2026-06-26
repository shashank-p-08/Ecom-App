#!/bin/bash

# E-Commerce App Setup Script
# This script helps you set up the project quickly

set -e

echo "🚀 E-Commerce App Setup"
echo "======================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo -e "${GREEN}✓${NC} Node.js $(node --version) found"

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo -e "${YELLOW}⚠${NC}  PostgreSQL command line tools not found"
    echo "Make sure PostgreSQL is installed and running"
fi

echo ""
echo "📦 Installing dependencies..."
echo ""

# Backend setup
echo -e "${BLUE}Backend Setup:${NC}"
cd backend

if [ ! -f ".env" ]; then
    echo "Creating .env file from template..."
    cp .env.example .env
    echo -e "${YELLOW}⚠${NC}  Please edit backend/.env with your configuration"
    echo "   - DATABASE_URL"
    echo "   - JWT_SECRET (generate with: node -e \"console.log(require('crypto').randomBytes(64).toString('hex'))\")"
    echo "   - STRIPE keys"
fi

echo "Installing backend dependencies..."
npm install

echo ""
read -p "Have you configured backend/.env? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${RED}Please configure backend/.env and run this script again${NC}"
    exit 1
fi

echo ""
read -p "Initialize database? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Initializing database..."
    NODE_TLS_REJECT_UNAUTHORIZED=0 node scripts/init-db.js
    
    echo ""
    read -p "Add inventory management columns? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        NODE_TLS_REJECT_UNAUTHORIZED=0 node scripts/add-inventory.js
    fi
fi

cd ..

# Frontend setup
echo ""
echo -e "${BLUE}Frontend Setup:${NC}"
cd frontend

if [ ! -f ".env" ]; then
    echo "Creating .env file from template..."
    cp .env.example .env
    echo -e "${YELLOW}⚠${NC}  Please edit frontend/.env with your configuration"
    echo "   - EXPO_PUBLIC_API_URL (use your computer's IP for physical device)"
    echo "   - EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY"
fi

echo "Installing frontend dependencies..."
npm install

cd ..

echo ""
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo "📝 Next steps:"
echo ""
echo "1. Make sure you've configured:"
echo "   - backend/.env"
echo "   - frontend/.env"
echo ""
echo "2. Start the backend:"
echo "   cd backend && npm start"
echo ""
echo "3. Start the frontend (in a new terminal):"
echo "   cd frontend && npm start"
echo ""
echo "4. Open the app:"
echo "   - Press 'a' for Android emulator"
echo "   - Press 'i' for iOS simulator"
echo "   - Scan QR code with Expo Go app on your phone"
echo ""
echo "📚 For detailed instructions, see:"
echo "   - SETUP_GUIDE.md - Complete setup guide"
echo "   - DEVELOPER_GUIDE.md - Developer reference"
echo "   - IMPROVEMENTS_SUMMARY.md - What's new"
echo ""
echo "🎉 Happy coding!"
