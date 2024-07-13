/**
 * @file keycloak.ts
 * @description Provides configuration for Keycloak as the authentication provider with NextAuth.js,
 *              and implements a function to refresh the access token using Keycloak's token endpoint.
 * @version 1.0.0
 * @date 2024-06-23
 * @copyright Translucent Computing 2024
 */

import KeycloakProvider from 'next-auth/providers/keycloak';
import type { JWT } from "next-auth/jwt"
import { authEnv } from '@/config/auth';

/**
 * Keycloak provider configuration for NextAuth.js
 * Configures Keycloak as the authentication provider with necessary parameters.
 */
const provider = {
  id: 'keycloak',
  provider: KeycloakProvider({
    authorization: {
      params: { scope: 'openid email profile offline_access' },
      url: `${authEnv.KEYCLOAK_ISSUER}/protocol/openid-connect/auth`,
    },
    clientId: authEnv.KEYCLOAK_CLIENT_ID,
    clientSecret: authEnv.KEYCLOAK_CLIENT_SECRET,
    issuer: authEnv.KEYCLOAK_ISSUER,
    wellKnown: `${authEnv.KEYCLOAK_ISSUER}/.well-known/openid-configuration`,
  }),
};

/**
 * Refreshes the access token using Keycloak's token endpoint.
 *
 * @param {JWT} token - The current JWT token containing the refresh token.
 * @returns {Promise<JWT>} - A promise that resolves to the new JWT token with refreshed access and refresh tokens.
 *
 * If the refresh is successful, it returns the updated token object with a new access token,
 * new access token expiry time, and possibly a new refresh token.
 * If the refresh fails, it logs the error and returns the old token object with an error field.
 */
export async function refreshAccessToken(token: JWT): Promise<JWT> {
  console.log("[Keycloak] Refreshing access token");
  if (!token.refreshToken) {
    console.log("[Keycloak] No refresh token available. User must log in again.");
    return {
      ...token,
      error: "NoRefreshTokenError",
    };
  }

  try {
    console.log("[Keycloak] Refresh token available. Proceeding with token refresh.");
    const params: Record<string, string> = {
      client_id: authEnv.KEYCLOAK_CLIENT_ID?? '',
      client_secret: authEnv.KEYCLOAK_CLIENT_SECRET?? '',
      grant_type: "refresh_token",
      refresh_token: token.refreshToken?? '',
      scope: 'openid profile email offline_access',
    };

    const tokenEndpoint = `${authEnv.KEYCLOAK_ISSUER}/protocol/openid-connect/token`;
    console.log("[Keycloak] Token endpoint:", tokenEndpoint);
    console.log("[Keycloak] Refresh request parameters:", params);

    const response = await fetch(tokenEndpoint, {
      body: new URLSearchParams(params),
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      method: "POST",
    });

    const refreshedTokens = await response.json();
    console.log("[Keycloak] Refreshed tokens response:", refreshedTokens);

    if (!response.ok) {
      console.error("[Keycloak] Failed to refresh token:", refreshedTokens);
      throw refreshedTokens;
    }

    console.log("[Keycloak] Token refreshed successfully");
    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      accessTokenExpires: Date.now() + refreshedTokens.expires_in * 1000,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken, // Fall back to old refresh token
    };
  } catch (error) {
    console.error("[Keycloak] Error refreshing token:", error);

    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}

export default provider;
