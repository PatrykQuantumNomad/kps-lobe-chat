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
        const validProvider = ssoProviders.find((item) => item.id === provider);

        if (validProvider) return validProvider.provider;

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
  }

  // If there's no access token, it means the user is not authenticated
  if (!token.accessToken) {
    return token;
  }

  if (token.ignoreRefreshToken) { // quick path for skipping refresh logic
    return token;
  } else {
    // Get current token if not expired
    if (Date.now() < token.accessTokenExpires) {
      return token;
    }

     // Refresh access token
    const refreshedToken = await refreshAccessToken(token);
    if (refreshedToken.error) {
      // Handle error by invalidating the session or taking necessary action
      token.error = refreshedToken.error;
      token.accessToken = undefined;
      token.refreshToken = undefined;
      token.accessTokenExpires = 0;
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

  if (session.user) {
    session.user.id = token.userId ?? session.user.id;
    session.accessToken = token.accessToken ?? session.accessToken;
    session.error = token.error;
  }
  return session;
};

// Updated: handle signIn errors
const signInCallback = async ({ account }: { account: Account | null}) => {
  if (account && account.provider === 'keycloak' && account.error) {
      console.error('Error during Keycloak login:', account.error);
      return `/auth/error?error=${encodeURIComponent("Testing")}`;
    }
  return true;
};

const redirectCallback = async({url, baseUrl}: {baseUrl: string, url: string}) => {
    // Allows relative callback URLs

    console.log(`URL: ${url}, BaseURL: ${baseUrl}`)

    if (url.startsWith("/")) return `${baseUrl}${url}`

    // Allows callback URLs on the same origin
    else if (new URL(url).origin === baseUrl) return url

    return baseUrl
}


/**
 * Configures NextAuth with necessary callbacks and providers.
 */
export const { auth, handlers, signIn, signOut } = NextAuth({
  callbacks: {
    jwt: jwtCallback,
    //redirect: redirectCallback,
    session: sessionCallback,
    signIn: signInCallback,
  },
  debug: false,
  jwt: {
    maxAge: 25*60, // 25 min
  },
  pages:{
    error: "/auth/error"
  },
  providers: initSSOProviders(),
  secret: authEnv.NEXT_AUTH_SECRET,
  session: {
    maxAge: 25*60, // 25 min
    strategy: 'jwt',
  },
  trustHost: true,
});
