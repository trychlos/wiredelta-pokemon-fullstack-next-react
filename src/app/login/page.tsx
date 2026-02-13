'use client';

import { signIn } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

function friendlyAuthError(code?: string | null) {
  // next-auth commonly uses: "CredentialsSignin"
  if (!code || code === 'CredentialsSignin') return 'Invalid email or password.';
  return `Sign-in failed (${code}).`;
}

export default function LoginPage() {
  const sp = useSearchParams();
  const router = useRouter();
  const next = sp?.get('next') ?? '/items';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Restore email after refresh/navigation
  useEffect(() => {
    const saved = sessionStorage.getItem('login.email');
    if (saved) setEmail(saved);
  }, []);

  // Persist email as user types
  useEffect(() => {
    sessionStorage.setItem('login.email', email);
  }, [email]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const res = await signIn('credentials', {
        email,
        password,
        redirect: false,
        // callbackUrl is optional when redirect:false, but nice to keep consistent
        callbackUrl: next,
      });

      // Robust failure detection
      if (!res || !res.ok || res.error) {
        setError(friendlyAuthError(res?.error));
        // optionally clear password only
        setPassword('');
        return;
      }

      // Success: client-side navigation (no full reload)
      router.replace(next);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ maxWidth: 420 }}>
      <h1>Login</h1>

      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
        <label>
          Email
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            autoComplete="email"
            style={{ width: '100%', padding: 8 }}
          />
        </label>

        <label>
          Password
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            autoComplete="current-password"
            style={{ width: '100%', padding: 8 }}
          />
        </label>

        {error && <div style={{ color: 'crimson' }}>{error}</div>}

        <button disabled={busy} style={{ padding: 10 }}>
          {busy ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p style={{ opacity: 0.7, marginTop: 12 }}>
        Demo: admin@example.com / admin123
      </p>
    </div>
  );
}
