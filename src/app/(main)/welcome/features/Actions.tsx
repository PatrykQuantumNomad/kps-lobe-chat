'use client';

import { Icon } from '@lobehub/ui';
import { Button } from 'antd';
import { SendHorizonal } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Flexbox } from 'react-layout-kit';
import { useUserStore } from '@/store/user';

const Actions = memo<{ mobile?: boolean }>(({ mobile }) => {
  const { t } = useTranslation(['welcome','auth']);
  const router = useRouter();
  const [openSignIn, isSignedIn] =useUserStore((s) => [s.openLogin, s.isSignedIn]);

  return (
    <Flexbox gap={16} horizontal={!mobile} justify={'center'}>
      {isSignedIn?
       <Button
        block={mobile}
        onClick={() => router.push('/chat')}
        size={'large'}
        style={{ minWidth: 160 }}
        type={'primary'}
      >
        <Flexbox align={'center'} gap={4} horizontal justify={'center'}>
          {t('button.start')}
          <Icon icon={SendHorizonal} />
        </Flexbox>
      </Button>
      :
        <Button block onClick={openSignIn} type={'primary'}>
          {t('auth:login')}
        </Button>
      }
    </Flexbox>
  );
});

export default Actions;
