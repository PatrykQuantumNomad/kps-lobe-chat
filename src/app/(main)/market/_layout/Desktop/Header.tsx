'use client';

import { ChatHeader, Logo } from '@lobehub/ui';
import { createStyles } from 'antd-style';
import { memo } from 'react';

export const useStyles = createStyles(({ css, token }) => ({
  logo: css`
    color: ${token.colorText};
    fill: ${token.colorText};
  `,
}));

const Header = memo(() => {
  const { styles } = useStyles();

  return (
    <ChatHeader
      left={<Logo className={styles.logo} extra={'Discover'} size={36} type={'text'} />}
    />
  );
});

export default Header;
