import LoginForm from './LoginForm';
import { getSafeInternalPath } from '@/lib/redirects';

interface LoginPageProps {
  searchParams: {
    next?: string;
    error?: string;
  };
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  const nextPath = getSafeInternalPath(searchParams.next);

  return <LoginForm nextPath={nextPath} authError={searchParams.error ?? null} />;
}
