import { useEffect, useState } from 'react';
import { authenticatedFetch } from './api';

// Jedan /user_data zahtev po sesiji stranice (keš po tokenu) — rolu potvrđuje server.
let cached = { token: null, promise: null };

const fetchIsAdmin = () => {
  const token = localStorage.getItem('authToken');
  if (!token) return Promise.resolve(false);
  if (cached.token !== token || !cached.promise) {
    cached = {
      token,
      promise: authenticatedFetch('/user_data').then((d) => d?.role === 'admin').catch(() => false),
    };
  }
  return cached.promise;
};

export default function useIsAdmin() {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    let active = true;
    fetchIsAdmin().then((v) => { if (active) setIsAdmin(v); });
    return () => { active = false; };
  }, []);
  return isAdmin;
}
