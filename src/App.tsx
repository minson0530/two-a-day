import { useAuth } from './hooks/useAuth';
import { SignIn } from './components/SignIn';
import { AppShell } from './components/AppShell';

export default function App() {
  const auth = useAuth();

  if (auth.status === 'loading') {
    return (
      <div className="center-screen muted" aria-busy="true">
        Loading…
      </div>
    );
  }
  if (auth.status === 'signed-out') return <SignIn initialError={auth.error} />;
  return <AppShell user={auth.user} profileError={auth.profileError} />;
}
