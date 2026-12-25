import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-stone/theme.css';
import './admin.css';
import { Banner } from '@astryxdesign/core/Banner';
import { Theme } from '@astryxdesign/core/theme';
import { stoneTheme } from '@astryxdesign/theme-stone/built';
import { useCallback, useEffect, useState } from 'react';
import usePageMeta from '../lib/usePageMeta';
import api from './api';
import Manager from './Manager';
import SignIn from './SignIn';

const Admin = () => {
  usePageMeta('Admin | tobithedev', 'Manage projects.', { hidden: true });
  const [session, setSession] = useState(null);
  const [problem, setProblem] = useState('');
  const check = useCallback(() => api('session').then(setSession, (error) => setProblem(error.message)), []);
  useEffect(() => { check(); }, [check]);

  return (
    <Theme theme={stoneTheme} mode="light">
      <div className="admin">
        {problem && <main className="desk"><Banner status="error" title={problem} /></main>}
        {!problem && session && (session.signedIn
          ? <Manager onSignedOut={check} />
          : <SignIn salt={session.salt} onSignedIn={check} />)}
      </div>
    </Theme>
  );
};

export default Admin;
