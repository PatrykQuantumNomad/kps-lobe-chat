'use client';

import { useSession } from 'next-auth/react';
import { memo, useEffect, useState } from 'react';
import { createStoreUpdater } from 'zustand-utils';

import { useUserStore } from '@/store/user';
import { LobeUser } from '@/types/user';

import { useIdleTimer } from 'react-idle-timer';

// eslint-disable-next-line unicorn/numeric-separators-style
const UPDATE_SESSION_TIME = 300000; // 5 mins
// eslint-disable-next-line unicorn/numeric-separators-style
const SESSION_IDLE_TIME = 900000; // 15 mins

const onUserIdle = () => {
  console.log('IDLE');
};

const onUserActive = () => {
  console.log('ACTIVE');
};

// update the user data into the context
const UserUpdater = memo(() => {
  const { data: session, status, update  } = useSession();
  const signOut = useUserStore((s) => s.logout);
  const [error, setError] = useState(null)

  const isSignedIn = (status === 'authenticated' && session && !!session.user) || false;

  const nextUser = session?.user;
  const useStoreUpdater = createStoreUpdater(useUserStore);

  const { isIdle } = useIdleTimer({
    onActive: onUserActive,
    onIdle: onUserIdle,
    throttle: 500,
    timeout: SESSION_IDLE_TIME, //milliseconds
  });

  const lobeUser = {
    avatar: nextUser?.image,
    email: nextUser?.email,
    fullName: nextUser?.name,
    id: nextUser?.id,
  } as LobeUser;

  useStoreUpdater('isLoaded', true);
  useStoreUpdater('user', lobeUser);
  useStoreUpdater('isSignedIn', isSignedIn);

  useStoreUpdater('nextSession', session);
  useStoreUpdater('nextUser', nextUser);

  // Listen for session changes to detect refresh token errors
  useEffect(() => {
    if (session?.signOut) {
      signOut();
    }
  }, [session, signOut]);

  useEffect(() => {
    if (!isSignedIn) {
      return; // Do not check session if the user is not signed in
    }

    const checkUserSession = setInterval(() => {
      const expiresTimeTimestamp = Math.floor(new Date(session?.expires?? '').getTime());
      const currentTimestamp = Date.now();
      const timeRemaining = expiresTimeTimestamp - currentTimestamp;

      // As long as the client is not idle and session has not expired refresh the session
      if (!isIdle() && timeRemaining > 0) {
        update().catch(err => setError(err));
      } else if (timeRemaining < 0) {
        // session has expired, logout the user and display session expiration message
        signOut()
      }
    }, UPDATE_SESSION_TIME)
    return () => clearInterval(checkUserSession)
  }, [update, isSignedIn, isIdle, session?.expires, signOut])

  // Listen for when the page is visible, if the user switches tabs
  // and makes our tab visible again, re-fetch the session
  useEffect(() => {
    if (!isSignedIn) {
      return; // Do not add event listener if the user is not signed in
    }

    const visibilityHandler = () =>
      document.visibilityState === "visible" && update()
    window.addEventListener("visibilitychange", visibilityHandler, false)
    return () =>
      window.removeEventListener("visibilitychange", visibilityHandler, false)
  }, [update, isSignedIn])

  return  (
    <div>
      {error && <div className="error">Session error: {error}</div>} {/* Display error */}
    </div>
  );
});

export default UserUpdater;
