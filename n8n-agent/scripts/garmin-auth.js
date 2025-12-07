/**
 * Garmin Connect Authentication Module for n8n
 *
 * This module provides authentication functionality to reuse existing Garmin OAuth tokens
 * from the garmin-grafana Docker setup. It reads tokens stored by the garmin-fetch-data
 * container and uses them to make authenticated API requests.
 *
 * Based on: python-garminconnect library & garth authentication
 * Token Location: ./garminconnect-tokens folder (mounted from Docker)
 */

const fs = require('fs');
const path = require('path');

class GarminAuth {
  constructor(tokenDir = null) {
    // Default to the Docker mount location
    this.tokenDir = tokenDir || path.join(__dirname, '../../garminconnect-tokens');
    this.tokens = null;
    this.oauth1Tokens = null;
    this.oauth2Token = null;
  }

  /**
   * Load existing OAuth tokens from the garminconnect-tokens directory
   * This reuses the authentication from your existing garmin-grafana setup
   */
  loadTokens() {
    try {
      // The garth library stores tokens in these files:
      // - oauth1_token.json: OAuth1 tokens
      // - oauth2_token.json: OAuth2 access token (this is what we need)

      const oauth1Path = path.join(this.tokenDir, 'oauth1_token.json');
      const oauth2Path = path.join(this.tokenDir, 'oauth2_token.json');

      if (!fs.existsSync(oauth1Path) || !fs.existsSync(oauth2Path)) {
        throw new Error(
          `Token files not found in ${this.tokenDir}. ` +
          `Please ensure your garmin-fetch-data container has successfully authenticated ` +
          `and created the token files.`
        );
      }

      // Load OAuth1 tokens (for signature-based requests)
      this.oauth1Tokens = JSON.parse(fs.readFileSync(oauth1Path, 'utf8'));

      // Load OAuth2 token (for bearer token authentication)
      this.oauth2Token = JSON.parse(fs.readFileSync(oauth2Path, 'utf8'));

      console.log('✓ Successfully loaded Garmin Connect authentication tokens');
      return true;
    } catch (error) {
      console.error('✗ Failed to load tokens:', error.message);
      throw error;
    }
  }

  /**
   * Get the OAuth2 bearer token for API requests
   * This is the primary authentication method used by Garmin Connect API
   */
  getAccessToken() {
    if (!this.oauth2Token) {
      throw new Error('Tokens not loaded. Call loadTokens() first.');
    }

    // Check if token is expired (basic check)
    if (this.oauth2Token.expires_at) {
      const expiresAt = new Date(this.oauth2Token.expires_at * 1000);
      const now = new Date();

      if (now >= expiresAt) {
        throw new Error(
          'OAuth2 token has expired. Please re-authenticate by running your ' +
          'garmin-fetch-data Docker container: docker compose run --rm garmin-fetch-data'
        );
      }
    }

    return this.oauth2Token.access_token;
  }

  /**
   * Get authentication headers for Garmin Connect API requests
   * Returns headers object ready to use with axios/fetch
   */
  getAuthHeaders() {
    const accessToken = this.getAccessToken();

    return {
      'Authorization': `Bearer ${accessToken}`,
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    };
  }

  /**
   * Make an authenticated request to Garmin Connect API
   * This is a helper method for n8n HTTP Request nodes
   */
  async makeAuthenticatedRequest(url, options = {}) {
    const headers = this.getAuthHeaders();

    const requestOptions = {
      method: options.method || 'GET',
      headers: {
        ...headers,
        ...options.headers
      }
    };

    if (options.body) {
      requestOptions.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(url, requestOptions);

      if (!response.ok) {
        throw new Error(`Garmin API request failed: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request error:', error.message);
      throw error;
    }
  }

  /**
   * Get token information for debugging
   */
  getTokenInfo() {
    if (!this.oauth2Token) {
      return { loaded: false };
    }

    const expiresAt = this.oauth2Token.expires_at
      ? new Date(this.oauth2Token.expires_at * 1000).toISOString()
      : 'Unknown';

    return {
      loaded: true,
      tokenType: this.oauth2Token.token_type,
      expiresAt: expiresAt,
      scope: this.oauth2Token.scope || 'Not specified'
    };
  }
}

// Export for use in n8n Code node or external scripts
module.exports = GarminAuth;

// If running as standalone script, test the authentication
if (require.main === module) {
  const auth = new GarminAuth();

  try {
    auth.loadTokens();
    console.log('\nToken Information:');
    console.log(JSON.stringify(auth.getTokenInfo(), null, 2));
    console.log('\nAuthentication headers ready for use:');
    console.log(JSON.stringify(auth.getAuthHeaders(), null, 2));
  } catch (error) {
    console.error('\n✗ Authentication test failed:', error.message);
    process.exit(1);
  }
}
