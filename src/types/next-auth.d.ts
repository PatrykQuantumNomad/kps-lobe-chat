import { type DefaultSession } from 'next-auth';

declare module 'next-auth' {
  /**
   * Returned by `useSession`, `auth`, contains information about the active session.
   */
  interface Session {
    accessToken?: string;
    error?: string;
    signOut?: boolean;
    user: {
      firstName?: string;
    } & DefaultSession['user'];
  }
  /**
   * More types can be extends here
   * ref: https://authjs.dev/getting-started/typescript
   */
}

declare module "next-auth/jwt" {
  /** Returned by the `jwt` callback and `auth`, when using JWT sessions */
  interface JWT {
    accessToken?: string;
    accessTokenExpires: number;
    error?: string;
    ignoreRefreshToken: boolean;
    refreshToken?: string;
    signOut?: boolean;
    userId: string;
  }
}
