import KeycloakProvider from 'next-auth/providers/keycloak';

import { authEnv } from '@/config/auth';

const provider = {
  id: 'keycloak',
  provider: KeycloakProvider({
    authorization: { params: { scope: 'openid email profile' } },
    clientId: authEnv.KEYCLOAK_CLIENT_ID,
    clientSecret: authEnv.KEYCLOAK_CLIENT_SECRET,
    issuer: authEnv.KEYCLOAK_ISSUER,
  }),
};

export default provider;
