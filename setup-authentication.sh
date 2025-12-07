#!/bin/bash

echo "=========================================="
echo "Garmin Authentication Setup"
echo "=========================================="
echo ""

# Step 1: Create compose.yml if it doesn't exist
if [ ! -f "compose.yml" ]; then
    echo "Step 1: Creating compose.yml from example..."
    cp compose-example.yml compose.yml
    echo "✓ compose.yml created"
else
    echo "Step 1: compose.yml already exists"
fi

echo ""

# Step 2: Create garminconnect-tokens folder
if [ ! -d "garminconnect-tokens" ]; then
    echo "Step 2: Creating garminconnect-tokens folder..."
    mkdir garminconnect-tokens

    # Set proper permissions (uid 1000 as required by container)
    chown 1000:1000 garminconnect-tokens 2>/dev/null || chmod 777 garminconnect-tokens

    echo "✓ garminconnect-tokens folder created"
else
    echo "Step 2: garminconnect-tokens folder already exists"
fi

echo ""
echo "=========================================="
echo "Setup Complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo ""
echo "1. Run the garmin-fetch-data container to authenticate:"
echo "   docker compose run --rm garmin-fetch-data"
echo ""
echo "2. When prompted, enter:"
echo "   - Your Garmin Connect email"
echo "   - Your Garmin Connect password"
echo "   - 2FA code (if you have 2FA enabled)"
echo ""
echo "3. Wait for the success message"
echo ""
echo "4. Then test the authentication:"
echo "   cd n8n-agent/scripts/"
echo "   node test-garmin-connection.js"
echo ""
