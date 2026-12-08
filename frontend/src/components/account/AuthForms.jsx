import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import Field from '../ui/Field.jsx';

// Sign in and register side by side, as on the original "My account" page.
export default function AuthForms({ onDone }) {
  const { login, register } = useAuth();
  const [busy, setBusy] = useState(null);
  const [errors, setErrors] = useState({});

  const submit = (kind, action) => async event => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(kind);
    setErrors({});
    try {
      const user = await action(form);
      onDone?.(user);
    } catch (error) {
      setErrors({ [kind]: error.message });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={submit('login', form => login(form.email, form.password))} className="card space-y-4 p-6">
        <h2 className="text-xl font-semibold">Login</h2>
        <Field label="Email address" name="email" type="email" autoComplete="email" required />
        <Field label="Password" name="password" type="password" autoComplete="current-password" required />
        {errors.login && <p className="text-sm text-red-600" role="alert">{errors.login}</p>}
        <button type="submit" className="btn-green w-full" disabled={busy}>{busy === 'login' ? 'Signing in…' : 'Log in'}</button>
      </form>
      <form onSubmit={submit('register', register)} className="card space-y-4 p-6">
        <h2 className="text-xl font-semibold">Register</h2>
        <Field label="Full name" name="name" autoComplete="name" required />
        <Field label="Email address" name="email" type="email" autoComplete="email" required />
        <Field label="Mobile number" name="phone" type="tel" autoComplete="tel" />
        <Field label="Password (8+ characters)" name="password" type="password" autoComplete="new-password" minLength={8} required />
        {errors.register && <p className="text-sm text-red-600" role="alert">{errors.register}</p>}
        <p className="text-xs text-gray-500">Your personal data will be used to process your orders and manage your account.</p>
        <button type="submit" className="btn-primary w-full" disabled={busy}>{busy === 'register' ? 'Creating account…' : 'Register'}</button>
      </form>
    </div>
  );
}
