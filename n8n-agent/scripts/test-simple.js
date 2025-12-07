const fs = require('fs');
const path = require('path');

// Load tokens
const tokenDir = path.join(__dirname, '../../garminconnect-tokens');
const oauth2Path = path.join(tokenDir, 'oauth2_token.json');
const oauth2Token = JSON.parse(fs.readFileSync(oauth2Path, 'utf8'));

console.log('Token loaded:', {
  type: oauth2Token.token_type,
  expiresAt: new Date(oauth2Token.expires_at * 1000).toISOString(),
  hasToken: oauth2Token.access_token ? 'Yes' : 'No'
});

// Try a simple API call
const headers = {
  'Authorization': `Bearer ${oauth2Token.access_token}`,
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
  'Accept': 'application/json'
};

// Test with the endpoint that python code uses
fetch('https://connect.garmin.com/modern/proxy/userprofile-service/userprofile', {
  method: 'GET',
  headers: headers
})
.then(response => {
  console.log('Response status:', response.status);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  return response.json();
})
.then(data => {
  console.log('✓ Success! User data:', {
    displayName: data.displayName,
    profileId: data.profileId,
    userName: data.userName
  });
})
.catch(error => {
  console.error('✗ Error:', error.message);
});
