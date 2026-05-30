#!/usr/bin/env bash
# OriginPort AI — Quick Setup Script
# Usage: bash scripts/setup.sh
# ──────────────────────────────────

set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo ""
echo -e "${BLUE}┌─────────────────────────────────────────┐${NC}"
echo -e "${BLUE}│  OriginPort AI — Setup                  │${NC}"
echo -e "${BLUE}│  Portaldot Mini Hackathon S1             │${NC}"
echo -e "${BLUE}└─────────────────────────────────────────┘${NC}"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js not found. Please install Node.js 18+ from https://nodejs.org"
  exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
  echo "❌ Node.js 18+ required. Current: $(node -v)"
  exit 1
fi

echo -e "${GREEN}✓ Node.js $(node -v) found${NC}"

# Install frontend dependencies
echo ""
echo "📦 Installing frontend dependencies..."
cd apps/web
npm install --silent
echo -e "${GREEN}✓ Dependencies installed${NC}"

# Set up environment file
if [ ! -f ".env.local" ]; then
  cp .env.example .env.local 2>/dev/null || echo "NEXT_PUBLIC_PORTALDOT_RPC=mock" > .env.local
  echo -e "${GREEN}✓ .env.local created from .env.example${NC}"
  echo -e "${YELLOW}  → Demo mode enabled (mock blockchain)${NC}"
  echo -e "${YELLOW}  → To use real AI: set AI_API_KEY in .env.local${NC}"
  echo -e "${YELLOW}  → To use real chain: set NEXT_PUBLIC_PORTALDOT_RPC in .env.local${NC}"
else
  echo -e "${GREEN}✓ .env.local already exists${NC}"
fi

cd ../..

echo ""
echo -e "${BLUE}┌─────────────────────────────────────────┐${NC}"
echo -e "${BLUE}│  Setup complete! 🎉                      │${NC}"
echo -e "${BLUE}└─────────────────────────────────────────┘${NC}"
echo ""
echo "Start the app:"
echo -e "  ${GREEN}npm run dev${NC}    (or: cd apps/web && npm run dev)"
echo ""
echo "Then open: http://localhost:3000"
echo ""
echo "Quick links:"
echo "  → Homepage:       http://localhost:3000"
echo "  → Create receipt: http://localhost:3000/create"
echo "  → Demo workflow:  http://localhost:3000/demo"
echo "  → Verify:         http://localhost:3000/verify"
echo "  → Seed receipt:   http://localhost:3000/receipt/000001"
echo ""
