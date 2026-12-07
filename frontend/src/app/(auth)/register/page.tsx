import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/currentUser';
import AuthForm from '../components/AuthForm';
import type { RegisterPageProps } from '../types';

export const metadata: Metadata = { title: 'Create your account · APIHub' };

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? '';

/** The invite email links here with ?email=…&code=…, so both fields arrive filled in. */
export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  if (await getCurrentUser()) redirect('/apis');
  const params = await searchParams;
  return <AuthForm mode="register" initialEmail={first(params.email)} initialCode={first(params.code)} />;
}
