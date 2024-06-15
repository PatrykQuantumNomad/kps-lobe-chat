import { PropsWithChildren } from 'react';
import { Center } from 'react-layout-kit';

const DesktopLayout = ({ children }: PropsWithChildren) => {
  return (
      <Center gap={16} style={{ height: '100%', width: '100%' }}>
        {children}
      </Center>
  );
};

export default DesktopLayout;
