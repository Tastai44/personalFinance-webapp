import { PageHeader } from '@/components/layout/PageHeader';
import { useAuth } from '@/features/auth/AuthContext';

import { PasswordForm } from '../components/PasswordForm';
import { ProfileForm } from '../components/ProfileForm';

export function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null; // RequireAuth guarantees a user; this is for the type checker
  return (
    <>
      <PageHeader title="Profile" />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <ProfileForm user={user} />
        <PasswordForm email={user.email} />
      </div>
    </>
  );
}
