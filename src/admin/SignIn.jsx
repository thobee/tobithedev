import { Button } from '@astryxdesign/core/Button';
import { TextInput } from '@astryxdesign/core/TextInput';
import { ArrowLeft, Check, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import tobi from '../assets/tobi.webp';
import api from './api';
import { MIN_PASSWORD, newSalt, passwordKey } from './password';

const Rule = ({ met, children }) => (
  <li className={met ? 'met' : undefined}><Check size={16} strokeWidth={3} aria-hidden />{children}<span className="sr">{met ? ', done' : ', not yet'}</span></li>
);

/** Signs in, or sets the password when opened from a one-time setup link (/admin#setup=code). */
const SignIn = ({ salt, onSignedIn }) => {
  const [code, setCode] = useState(() => window.location.hash.match(/^#setup=([\w-]+)$/)?.[1]);
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [shown, setShown] = useState(false);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const longEnough = password.length >= MIN_PASSWORD;
  const matches = password !== '' && password === repeat;

  const submit = async (event) => {
    event.preventDefault();
    if (!password) return setProblem('Type your password.');
    if (code && !longEnough) return setProblem(`Use ${MIN_PASSWORD} characters or more.`);
    if (code && !matches) return setProblem('The two passwords are not the same.');
    setBusy(true);
    setProblem('');
    try {
      const useSalt = code ? newSalt() : salt;
      const key = await passwordKey(password, useSalt);
      await api(code ? 'password' : 'session', 'POST', code ? { code, key, salt: useSalt } : { key });
      if (code) {
        window.history.replaceState(null, '', '/admin');
        setCode(undefined);
      }
      onSignedIn();
    } catch (error) {
      setProblem(error.message);
      setBusy(false);
    }
  };

  const type = shown ? 'text' : 'password';
  const status = problem ? { type: 'error', message: problem } : undefined;
  const change = (set) => (value) => { setProblem(''); set(value); };

  return (
    <div className="login">
      <div className="login-art" aria-hidden>
        <span>TOBI</span>
        <img src={tobi} alt="" />
      </div>
      <main className="login-side">
        <a className="login-back" href="/"><ArrowLeft size={18} aria-hidden /> Back to your site</a>
        {!code && !salt ? (
          <div className="login-form">
            <h1>Almost there</h1>
            <p>Your password isn’t set yet. Open your setup link to choose one.</p>
          </div>
        ) : (
          <form className="login-form" onSubmit={submit} noValidate>
            <h1>{code ? 'Choose your password' : 'Welcome back, Tobi'}</h1>
            <p>{code ? 'You’ll use it every time you sign in, so save it somewhere safe.' : 'Sign in to add a project or update one.'}</p>
            <input type="text" name="username" autoComplete="username" value="tobithedev" readOnly hidden />
            <div className="login-password">
              <TextInput
                type={type}
                size="lg"
                label="Password"
                hasAutoFocus
                autoComplete={code ? 'new-password' : 'current-password'}
                value={password}
                onChange={change(setPassword)}
                status={code ? undefined : status}
                width="100%"
              />
              <button type="button" onClick={() => setShown(!shown)} aria-pressed={shown} aria-label="Show password">
                {shown ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}{shown ? 'Hide' : 'Show'}
              </button>
            </div>
            {code && (
              <>
                <TextInput type={type} size="lg" label="Type it again" autoComplete="new-password" value={repeat} onChange={change(setRepeat)} status={status} width="100%" />
                <ul className="login-rules">
                  <Rule met={longEnough}>{MIN_PASSWORD} characters or more</Rule>
                  <Rule met={matches}>Both boxes match</Rule>
                </ul>
              </>
            )}
            <Button type="submit" variant="primary" size="lg" label={code ? 'Save password' : 'Sign in'} isLoading={busy} />
            {!code && (
              <details>
                <summary>Forgot your password?</summary>
                <p>You’ll need a new setup link. It lets you choose another password, and signs out every device that was signed in.</p>
              </details>
            )}
          </form>
        )}
      </main>
    </div>
  );
};

export default SignIn;
