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
import Posts from './Posts';
import SignIn from './SignIn';
import TopBar from './TopBar';

const Admin = () => {
  usePageMeta('Admin | tobithedev', 'Manage projects.', { hidden: true });
  const [session, setSession] = useState(null);
  const [problem, setProblem] = useState('');
  const [section, setSection] = useState('Projects');
  const check = useCallback(() => api('session').then(setSession, (error) => setProblem(error.message)), []);
  useEffect(() => { check(); }, [check]);

  const signOut = () => api('session', 'DELETE').then(check, (error) => setProblem(error.message));
  const bar = <TopBar section={section} onSection={setSection} onSignOut={signOut} />;

  return (
    <Theme theme={stoneTheme} mode="light">
      <div className="admin">
        {problem && <main className="desk"><Banner status="error" title={problem} /></main>}
        {!problem && session && (session.signedIn
          ? ( // Both stay open, so changes waiting in one are still there after a look at the other.
            <>
              <div hidden={section !== 'Projects'}><Manager bar={bar} /></div>
              <div hidden={section !== 'Blog'}><Posts bar={bar} /></div>
            </>
          )
          : <SignIn salt={session.salt} onSignedIn={check} />)}
      </div>
    </Theme>
  );
};

export default Admin;
