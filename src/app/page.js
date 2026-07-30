// app/page.js
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check both localStorage and cookies
    const token = localStorage.getItem('token');
    
    // Also check if cookie exists (for middleware compatibility)
    const hasCookie = document.cookie.split(';').some(item => item.trim().startsWith('token='));
    
    if (token || hasCookie) {
      // If token exists in localStorage but not in cookie, set it
      if (token && !hasCookie) {
        const expires = new Date(Date.now() + 7 * 864e5).toUTCString();
        document.cookie = `token=${token}; expires=${expires}; path=/; SameSite=Lax`;
      }
      router.replace('/dashboard');
    } else {
      router.replace('/login');
    }
    
    setIsLoading(false);
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#DAA249] border-t-transparent"></div>
          <p className="text-slate-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return null;
}