import { memo } from 'react';

import UserInfo from './UserInfo';

const UserLoginOrSignup = memo<{ onClick: () => void }>(() => {
  return (
    <UserInfo />
  );
});

export default UserLoginOrSignup;
