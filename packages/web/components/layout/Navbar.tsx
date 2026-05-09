'use client';

import { useAuth } from '@/components/providers/AuthProvider';
import NavbarClient from './NavbarClient';

export default function Navbar() {
  const { isAuthenticated } = useAuth();
  return <NavbarClient isLoggedIn={isAuthenticated} />;
}
