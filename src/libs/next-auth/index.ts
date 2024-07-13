import NextAuth, { Session} from 'next-auth';
import { JWT } from "next-auth/jwt"
import { Account } from "@auth/core/types"
import { authEnv } from '@/config/auth';

import { ssoProviders } from './sso-providers';
import { refreshAccessToken } from './sso-providers/keycloak'

/**
 * Initializes SSO providers based on environment variables.
 *
 * @returns {Array} An array of valid SSO providers' configurations.
 * @throws {Error} If a specified provider is not supported.
 */
export const initSSOProviders = () => {
  return authEnv.NEXT_PUBLIC_ENABLE_NEXT_AUTH
    ? authEnv.NEXT_AUTH_SSO_PROVIDERS.split(/[,，]/).map((provider) => {
        console.log(`[NextAuth] Checking provider: ${provider}`);
        const validProvider = ssoProviders.find((item) => item.id === provider);

        if (validProvider) {
          console.log(`[NextAuth] Provider ${provider} is valid`);
          return validProvider.provider;
        }

        throw new Error(`[NextAuth] provider ${provider} is not supported`);
      })
    : [];
};

/**
 * JWT callback to process the JWT token.
 *
 * @param {Object} param - Contains the token and account information.
 * @param {JWT} param.token - The current JWT token.
 * @param {any} param.account - The account information from the authentication provider.
 * @returns {Promise<JWT>} The processed token, refreshed if necessary.
 */
const jwtCallback = async ({token, account}: {
    account: Account | null;
    token: JWT;
  }): Promise<JWT> => {

  if (account) {
    if (account.provider === 'keycloak' && account.access_token) {
      token.accessToken = account.access_token;
      token.accessTokenExpires = (account.expires_at ?? 0) * 1000;
      token.refreshToken = account.refresh_token;
      token.ignoreRefreshToken = false
    } else {
      token.ignoreRefreshToken = true;
    }
    token.userId = account.providerAccountId;
    token.signOut = false;
  }

  // If there's no access token, it means the user is not authenticated
  if (!token.accessToken) {
    console.log("[NextAuth] No access token found");
    return token;
  }

  if (token.ignoreRefreshToken) { // quick path for skipping refresh logic
    console.log("[NextAuth] Ignoring refresh token");
    return token;
  } else {
    // Get current token if not expired
    if (Date.now() < token.accessTokenExpires) {
      console.log("[NextAuth] Token not expired, returning current token");
      return token;
    }

     // Refresh access token
    console.log("[NextAuth] Access token expired, refreshing token");
    const refreshedToken = await refreshAccessToken(token);
    console.log("[NextAuth] Refreshed token:", refreshedToken);
    if (refreshedToken.error) {
      console.log("[NextAuth] Error refreshing token:", refreshedToken.error);
      token.error = refreshedToken.error;
      token.accessToken = undefined;
      token.refreshToken = undefined;
      token.accessTokenExpires = 0;
      token.signOut = true;
    }

    return refreshedToken;
  }
};

/**
 * Session callback to process the session object.
 *
 * @param {Object} param - Contains the session and token information.
 * @param {Session} param.session - The current session.
 * @param {JWT} param.token - The JWT token.
 * @returns {Promise<Session>} The processed session object.
 */
const sessionCallback = async ({session,token}: {
  session: Session;
  token: JWT;
}): Promise<Session> => {
  console.log("[NextAuth] Session callback called");
  console.log("[NextAuth] Session before processing:", session);
  console.log("[NextAuth] Token:", token);

  if (session.user) {
    session.user.id = token.userId ?? session.user.id;
    session.accessToken = token.accessToken ?? session.accessToken;
    session.error = token.error;
    session.signOut = token.signOut;
  }

  console.log("[NextAuth] Session after processing:", session);
  return session;
};

/**
 * Configures NextAuth with necessary callbacks and providers.
 */
export const { auth, handlers, signIn, signOut } = NextAuth({
  callbacks: {
    jwt: jwtCallback,
    session: sessionCallback,
  },
  debug: false,
  jwt: {
    maxAge: 24 * 60 * 60, // 1 day
  },
  pages:{
    error: "/auth/error"
  },
  providers: initSSOProviders(),
  secret: authEnv.NEXT_AUTH_SECRET,
  session: {
    maxAge: 24 * 60 * 60, // 1 day
    strategy: 'jwt',
  },
  trustHost: true,
});
