// Stub types for Azure - no longer using Azure authentication
// This file is kept for compatibility during migration to Authentik

// Minimal configuration interface to replace Azure Configuration
export interface Configuration {
  auth?: {
    clientId?: string;
    authority?: string;
    knownAuthorities?: string[];
    redirectUri?: string;
  };
}

// configuration for Azure AD B2C (now stubbed for compatibility)
export interface AzureAuthConfig {
  client: Configuration;
  api: {
    // scopes needed to access the app's API
    b2cScopes: string[];
  };

  // scopes to be granted at login. Additional API-level scopes are included
  // in api.b2cScopes
  loginRequest: {
    scopes: string[];
  };
}
