#!/bin/bash
# deploy.sh — Deploy OriginReceiptRegistry to an ink! 5 compatible Contracts node
#
# Prerequisites:
#   - cargo-contract: cargo install cargo-contract
#   - ink! 5 compatible Contracts node running
#   - Funded wallet for the selected network gas token
#
# Usage:
#   chmod +x scripts/deploy.sh
#   ./scripts/deploy.sh

set -e

echo "═══════════════════════════════════════════════════"
echo "  OriginPort AI — Deploy OriginReceiptRegistry"
echo "═══════════════════════════════════════════════════"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CONTRACT_DIR="$ROOT_DIR/contracts/origin_receipt_registry"
RPC_URL="${PORTALDOT_RPC:-ws://127.0.0.1:9944}"
SURI="${PORTALDOT_SURI:-//Alice}"

# Step 1: Build the contract
echo ""
echo "→ Building contract..."
cd "$CONTRACT_DIR"
cargo contract build --release
echo "✓ Contract built"

# Step 2: Run tests
echo ""
echo "→ Running tests..."
cargo test
echo "✓ Tests passed"

# Step 3: Deploy
echo ""
echo "→ Deploying contract ($RPC_URL)..."
echo "  Wallet: $SURI"
echo ""

if ! UPLOAD_OUTPUT=$(cargo contract instantiate \
  --constructor new \
  --suri "$SURI" \
  --url "$RPC_URL" \
  --execute \
  2>&1); then
  echo "$UPLOAD_OUTPUT"
  exit 1
fi

echo "$UPLOAD_OUTPUT"

# Extract contract address from output
CONTRACT_ADDRESS=$(echo "$UPLOAD_OUTPUT" | grep -oP '^\s*Contract\s+\K\S+' | tail -1)

if [ -n "$CONTRACT_ADDRESS" ]; then
  echo ""
  echo "✓ Contract deployed!"
  echo "  Address: $CONTRACT_ADDRESS"
  echo ""
  echo "Update your .env.local:"
  echo "  NEXT_PUBLIC_CONTRACT_ADDRESS=$CONTRACT_ADDRESS"
  echo "  NEXT_PUBLIC_PORTALDOT_RPC=$RPC_URL"
  echo "  NEXT_PUBLIC_NETWORK_NAME=Local ink! 5 Development"
else
  echo ""
  echo "⚠ Could not extract contract address. Check the output above."
  echo "  Set NEXT_PUBLIC_CONTRACT_ADDRESS manually in .env.local"
fi

cd - > /dev/null
echo ""
echo "═══════════════════════════════════════════════════"
echo "  Done"
echo "═══════════════════════════════════════════════════"
