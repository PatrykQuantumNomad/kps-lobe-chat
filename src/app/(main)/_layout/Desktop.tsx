'use client';

import { useTheme } from 'antd-style';
import { memo } from 'react';
import { Flexbox } from 'react-layout-kit';

import { usePlatform } from '@/hooks/usePlatform';
import { usePathname } from 'next/navigation'

import { LayoutProps } from './type';

const Layout = memo<LayoutProps>(({ children, nav }) => {
  const { isPWA } = usePlatform();
  const theme = useTheme();
  const pathname = usePathname()

  // Check for specific paths to conditionally render the navigation
  const skipNav = pathname === '/welcome' || pathname === '/auth/error';


  return (
    <Flexbox
      height={'100%'}
      horizontal
      style={{
        borderTop: isPWA ? `1px solid ${theme.colorBorder}` : undefined,
        position: 'relative',
      }}
      width={'100%'}
    >
      {!skipNav && nav}
      {children}
    </Flexbox>
  );
});

Layout.displayName = 'DesktopMainLayout';

export default Layout;
