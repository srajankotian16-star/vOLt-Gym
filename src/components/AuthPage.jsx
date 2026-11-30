import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';
import { isGoogleConfigured, preloadGoogle, signInWithGoogle } from '../auth/googleAuth.js';
import { ArrowIcon, BrandMark, CheckIcon, EyeIcon, GoogleIcon } from './Icons.jsx';

const EMPTY_FORM = { name: '', email: '', password: '', confirm: '' };

function Field({ id, label, error, children }) {
  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

function CheckLine({ checked, onChange, children }) {
  return (
    <label className="checkline">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span className="check-box" aria-hidden="true">
        <CheckIcon size={12} />
      </span>
      <span className="checkline-text">{children}</span>
    </label>
  );
}

export default function AuthPage() {
  const { signIn, signUp, signInWithGoogle: createGoogleSession } = useAuth();
  const [mode, setMode] = useState('login');
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  useEffect(() => {
    preloadGoogle();
  }, []);

  useEffect(() => {
    setErrors({});
    setFormError('');
    setNotice('');
  }, [mode]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const validate = () => {
    const next = {};

    if (mode === 'signup' && !values.name.trim()) next.name = 'Enter your full name.';
    if (!values.email.trim()) next.email = 'Enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = 'That email address looks invalid.';

    if (!values.password) next.password = 'Enter your password.';
    else if (values.password.length < 8) next.password = 'Use at least 8 characters.';

    if (mode === 'signup') {
      if (!values.confirm) next.confirm = 'Confirm your password.';
      else if (values.confirm !== values.password) next.confirm = 'Passwords do not match.';
      if (!agreed) next.agreed = 'You need to accept the member terms.';
    }

    return next;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setNotice('');

    if (Object.keys(nextErrors).length > 0) {
      setFormError('Please fix the highlighted fields.');
      return;
    }

    setBusy(true);
    setFormError('');

    try {
      if (mode === 'login') {
        signIn(values.email, values.password);
      } else {
        signUp({ name: values.name, email: values.email, password: values.password });
      }
    } catch (error) {
      setFormError(error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleBusy(true);
    setFormError('');
    setNotice('');

    try {
      const profile = await signInWithGoogle();
      createGoogleSession(profile);
    } catch (error) {
      setFormError(error.message || 'Google sign-in failed. Please try again.');
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleForgot = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      setErrors((current) => ({ ...current, email: 'Enter your email first.' }));
      setFormError('Add your email address to continue.');
      return;
    }
    setFormError('');
    setNotice(`Password reset instructions would be sent to ${values.email.trim()} (demo only — no email is sent).`);
  };

  const switchMode = () => {
    setMode((current) => (current === 'login' ? 'signup' : 'login'));
    setValues(EMPTY_FORM);
    setShowPassword(false);
  };

  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div className="aside-grid" aria-hidden="true" />
        <div className="aside-orb aside-orb--one" aria-hidden="true" />
        <div className="aside-orb aside-orb--two" aria-hidden="true" />

        <div className="brand brand--light">
          <span className="brand-icon"><BrandMark size={22} /></span>
          <span>FORGE</span>
        </div>

        <div className="aside-body">
          <span className="eyebrow">MEMBER ACCESS</span>
          <h1 className="aside-title">
            Show up.<br />
            <em>Put in work.</em><br />
            Repeat.
          </h1>
          <p className="aside-text">
            Your training plan, classes and progress — all in one place. No excuses. Just the plan and the work.
          </p>

          <div className="aside-stats">
            <div><strong>24/7</strong><span>Gym access</span></div>
            <div><strong>60+</strong><span>Weekly classes</span></div>
            <div><strong>12k</strong><span>Members strong</span></div>
          </div>
        </div>

        <div className="aside-quote">
          <span className="quote-line" />
          <p>“The only bad workout is the one you didn't do.”</p>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <div className="brand brand--mobile">
            <span className="brand-icon"><BrandMark size={20} /></span>
            <span>FORGE</span>
          </div>

          <div className="tabs" role="tablist" aria-label="Account access">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`tab${mode === 'login' ? ' tab--active' : ''}`}
              onClick={() => setMode('login')}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`tab${mode === 'signup' ? ' tab--active' : ''}`}
              onClick={() => setMode('signup')}
            >
              Sign up
            </button>
          </div>

          <div className="auth-intro">
            <h2>{mode === 'login' ? 'Welcome back.' : 'Join FORGE.'}</h2>
            <p>{mode === 'login' ? 'Pick up right where you left off.' : 'Create your member account and get moving.'}</p>
          </div>

          <button type="button" className="btn btn--google" onClick={handleGoogle} disabled={busy || googleBusy}>
            {googleBusy ? <span className="spinner spinner--dark" /> : <GoogleIcon />}
            <span>{googleBusy ? 'Connecting…' : `Continue with Google`}</span>
          </button>
          {!isGoogleConfigured && (
            <p className="demo-hint">Demo mode — no Google account needed. Add a client ID to use your real account.</p>
          )}

          <div className="separator"><span>or use your email</span></div>

          {formError && <div className="alert" role="alert">{formError}</div>}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {mode === 'signup' && (
              <Field id="name" label="Full name" error={errors.name}>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Alex Rivera"
                  value={values.name}
                  onChange={handleChange}
                />
              </Field>
            )}

            <Field id="email" label="Email address" error={errors.email}>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={handleChange}
              />
            </Field>

            <Field id="password" label="Password" error={errors.password}>
              <div className="input-wrap">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder="At least 8 characters"
                  value={values.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="input-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <EyeIcon visible={showPassword} />
                </button>
              </div>
            </Field>

            {mode === 'signup' && (
              <Field id="confirm" label="Confirm password" error={errors.confirm}>
                <input
                  id="confirm"
                  name="confirm"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  value={values.confirm}
                  onChange={handleChange}
                />
              </Field>
            )}

            {mode === 'login' ? (
              <div className="form-row">
                <CheckLine checked={remember} onChange={() => setRemember((current) => !current)}>
                  Remember me
                </CheckLine>
                <button type="button" className="link-button" onClick={handleForgot}>Forgot password?</button>
              </div>
            ) : (
              <div className="terms">
                <CheckLine checked={agreed} onChange={() => setAgreed((current) => !current)}>
                  I agree to the member terms and privacy policy.
                </CheckLine>
                {errors.agreed && <span className="field-error">{errors.agreed}</span>}
              </div>
            )}

            <button type="submit" className="btn btn--primary" disabled={busy}>
              {busy ? <span className="spinner" /> : null}
              <span>{busy ? 'Please wait…' : mode === 'login' ? 'Log in to FORGE' : 'Create my account'}</span>
              {!busy && <ArrowIcon />}
            </button>
          </form>

          {notice && <p className="notice">{notice}</p>}

          <p className="switch-hint">
            {mode === 'login' ? 'New to FORGE?' : 'Already a member?'}{' '}
            <button type="button" className="link-button" onClick={switchMode}>
              {mode === 'login' ? 'Create an account' : 'Log in instead'}
            </button>
          </p>
        </div>

        <p className="auth-main-footer">© 2026 FORGE Fitness. Built for the work.</p>
      </main>
    </div>
  );
}
