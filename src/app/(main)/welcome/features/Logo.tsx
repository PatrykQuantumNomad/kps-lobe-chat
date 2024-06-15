'use client';

import { memo } from 'react';
import { Center } from 'react-layout-kit';
import Image from 'next/image';

const Logo = memo<{ mobile?: boolean }>(({ mobile }) => {
  return mobile ? (
    <Center height={240} width={240}>
      <Image
        alt="Kubert"
        height={240}
        priority={true}
        src="/images/kubertisolated.png"
        width={240}/>
    </Center>
  ) : (
    <Center>
      <Image
        alt="Kubert"
        height={240}
        priority={true}
        src="/images/kubertisolated.png"
        width={240}/>
    </Center>
  );
});

export default Logo;
