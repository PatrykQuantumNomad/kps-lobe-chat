import { useRouter } from 'next/navigation';
import { memo } from 'react';
import { Flexbox } from 'react-layout-kit';

import Menu from '@/components/Menu';
import { useUserStore } from '@/store/user';
import { authSelectors } from '@/store/user/selectors';

import DataStatistics from '../DataStatistics';
import UserInfo from '../UserInfo';
import ThemeButton from './ThemeButton';
import { useMenu } from './useMenu';

const PanelContent = memo<{ closePopover: () => void }>(({ closePopover }) => {
  const router = useRouter();
  const isLoginWithAuth = useUserStore(authSelectors.isLoginWithAuth);
  const [signOut, openUserProfile, enableAuth] = useUserStore((s) => [
    s.logout,
    s.openUserProfile,
    s.enableAuth()
  ]);
  const { mainItems, logoutItems } = useMenu();

  const handleOpenProfile = () => {
    if (!enableAuth) return;
    openUserProfile();
    closePopover();
  };

  const handleSignOut = () => {
    signOut();
    closePopover();
    router.push('/welcome');
  };

  return (
    <Flexbox gap={2} style={{ minWidth: 300 }}>
      {isLoginWithAuth ? (
        <>
          <UserInfo onClick={handleOpenProfile} />
          <DataStatistics />
        </>
      ) : null}
      <Menu items={mainItems} onClick={closePopover} />
      <Flexbox
        align={'center'}
        horizontal
        justify={'space-between'}
        style={isLoginWithAuth ? { paddingRight: 6 } : { padding: '0px 0px 0px 0px' }}
      >
        {isLoginWithAuth ? (
          <Menu items={logoutItems} onClick={handleSignOut} />
        ) : null}
      </Flexbox>
      <Flexbox
        horizontal
        justify={'right'}
        style={{padding: '6px 6px 6px 0'}}
      >
        <ThemeButton />
      </Flexbox>
    </Flexbox>
  );
});

export default PanelContent;
