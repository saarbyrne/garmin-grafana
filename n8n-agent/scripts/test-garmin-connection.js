/**
 * Test Script for Garmin Connect Authentication
 *
 * This script tests the authentication setup and makes a simple API call
 * to verify that your existing tokens work correctly.
 *
 * Run with: node test-garmin-connection.js
 */

const GarminAuth = require('./garmin-auth');

async function testConnection() {
  console.log('='.repeat(60));
  console.log('Garmin Connect Authentication Test');
  console.log('='.repeat(60));
  console.log('');

  // Step 1: Load tokens
  console.log('Step 1: Loading authentication tokens...');
  const auth = new GarminAuth();

  try {
    auth.loadTokens();
    console.log('✓ Tokens loaded successfully\n');
  } catch (error) {
    console.error('✗ Failed to load tokens:', error.message);
    console.log('\nTroubleshooting:');
    console.log('1. Ensure your garmin-fetch-data Docker container has run at least once');
    console.log('2. Check that ./garminconnect-tokens folder exists and contains:');
    console.log('   - oauth1_token.json');
    console.log('   - oauth2_token.json');
    console.log('3. Run: docker compose run --rm garmin-fetch-data');
    console.log('   to authenticate and generate tokens\n');
    process.exit(1);
  }

  // Step 2: Display token info
  console.log('Step 2: Token Information:');
  const tokenInfo = auth.getTokenInfo();
  console.log(`  - Token Type: ${tokenInfo.tokenType}`);
  console.log(`  - Expires At: ${tokenInfo.expiresAt}`);
  console.log(`  - Scope: ${tokenInfo.scope}`);
  console.log('');

  // Step 3: Test API connection with a simple request
  console.log('Step 3: Testing API connection...');
  console.log('  Making request to: /modern/proxy/userprofile-service/userprofile');

  try {
    const headers = auth.getAuthHeaders();

    const response = await fetch('https://connect.garmin.com/modern/proxy/userprofile-service/userprofile', {
      method: 'GET',
      headers: headers
    });

    if (!response.ok) {
      throw new Error(`API returned status ${response.status}: ${response.statusText}`);
    }

    const userData = await response.json();

    console.log('✓ API connection successful!\n');
    console.log('User Profile Data:');
    console.log(`  - Display Name: ${userData.displayName || 'N/A'}`);
    console.log(`  - User ID: ${userData.profileId || 'N/A'}`);
    console.log(`  - User Email: ${userData.userName || 'N/A'}`);
    console.log('');

    // Step 4: Test activities endpoint
    console.log('Step 4: Testing activities endpoint...');
    const today = new Date().toISOString().split('T')[0];
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const activitiesUrl = `https://connect.garmin.com/modern/proxy/activitylist-service/activities/search/activities?startDate=${sevenDaysAgo}&endDate=${today}&limit=5`;

    const activitiesResponse = await fetch(activitiesUrl, {
      method: 'GET',
      headers: headers
    });

    if (!activitiesResponse.ok) {
      throw new Error(`Activities API returned status ${activitiesResponse.status}`);
    }

    const activities = await activitiesResponse.json();

    console.log(`✓ Successfully fetched activities (found ${activities.length || 0} in the last 7 days)`);

    if (activities.length > 0) {
      console.log('\nRecent Activity:');
      const latest = activities[0];
      console.log(`  - Activity Name: ${latest.activityName || 'Unnamed'}`);
      console.log(`  - Type: ${latest.activityType?.typeKey || 'Unknown'}`);
      console.log(`  - Date: ${latest.startTimeLocal || 'N/A'}`);
      console.log(`  - Duration: ${Math.round((latest.duration || 0) / 60)} minutes`);
      console.log(`  - Distance: ${((latest.distance || 0) / 1000).toFixed(2)} km`);
    }

    console.log('');
    console.log('='.repeat(60));
    console.log('✓ ALL TESTS PASSED!');
    console.log('='.repeat(60));
    console.log('\nYour authentication is working correctly.');
    console.log('You can now proceed to Phase 2: Building the n8n workflow.\n');

  } catch (error) {
    console.error('✗ API test failed:', error.message);
    console.log('\nTroubleshooting:');
    console.log('1. Your tokens may have expired (they last ~1 year)');
    console.log('2. Run: docker compose run --rm garmin-fetch-data');
    console.log('   to refresh your authentication');
    console.log('3. Check if Garmin Connect is accessible from your network');
    console.log('4. Verify your firewall/VPN settings\n');
    process.exit(1);
  }
}

// Run the test
testConnection().catch(error => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
