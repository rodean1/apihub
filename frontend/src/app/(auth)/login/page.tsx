import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/currentUser';
import AuthForm from '../components/AuthForm';

export const metadata: Metadata = { title: 'Sign in · APIHub' };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect('/apis');
  return <AuthForm mode="login" />;
}
