// app/reset-password/page.js
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../../lib/axios';
import toast from 'react-hot-toast';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    // Check if OTP was verified
    const otpVerified = sessionStorage.getItem('otpVerified');
    const email = sessionStorage.getItem('resetEmail');
    
    if (!otpVerified || !email) {
      toast.error('Please complete the verification process');
      router.push('/forgot-password');
      return;
    }
  }, [router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.password || !formData.confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    const email = sessionStorage.getItem('resetEmail');
    if (!email) {
      toast.error('Session expired. Please try again.');
      router.push('/forgot-password');
      return;
    }

    setLoading(true);

    try {
      // Replace with your actual API endpoint
      const response = await api.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/reset-password`,
        {
          email,
          password: formData.password
        }
      );

      if (response.data.success) {
        // Clear session storage
        sessionStorage.removeItem('resetEmail');
        sessionStorage.removeItem('otpVerified');
        
        toast.success('Password reset successfully! Please login with your new password.');
        router.push('/login');
      } else {
        toast.error(response.data.message || 'Failed to reset password');
      }
    } catch (error) {
      console.error('Reset password error:', error);
      toast.error(error.response?.data?.message || 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-[url('/login-bg4.jpeg')] bg-cover bg-center relative">
      <div className="absolute inset-0 bg-black/10 backdrop-blur-[6px]" />

      <div className="w-full max-w-[500px] animate-fadeIn relative z-10">
        <div className="relative">
          <div className="absolute inset-0 rounded-[28px] border-2 border-white/80 pointer-events-none blur-[0.2px] shadow-[0_0_10px_rgba(255,255,255,0.3)]" />

          <div className="
            relative
            bg-white/5
            backdrop-blur-[10px]
            rounded-[28px]
            p-10 md:p-14
            min-h-[480px]
            flex flex-col justify-center
            shadow-[0_8px_32px_rgba(0,0,0,0.28)]
            border border-white/10
          ">
            {/* Header */}
            <div className="text-left mb-8">
              <h1 className="text-[44px] font-bold text-black tracking-tight text-center">Reset Password</h1>
              <p className="text-[16px] text-black/90 mt-1 text-center">Enter your new password</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* New Password Field */}
              <div className="relative overflow-visible">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  className="
                    w-full
                    pl-7
                    pr-14
                    py-4
                    bg-white/14
                    backdrop-blur-sm
                    border border-white/80
                    rounded-[12px]
                    text-black
                    text-[16px]
                    placeholder:text-black/800
                    focus:outline-none
                    focus:ring-100
                    focus:ring-[#8BC34A]/25
                    transition-all
                    duration-300
                  "
                  placeholder="New Password"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-4 -translate-y-1/2 flex items-center text-black/60 hover:text-black transition-colors z-50 p-2"
                >
                  {showPassword ? (
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  ) : (
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5s8.268 2.943 9.542 7c-1.274 4.057-5.065 7-9.542 7S3.732 16.057 2.458 12z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
                    </svg>
                  )}
                </button>
              </div>

              {/* Confirm Password Field */}
              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  className="
                    w-full
                    px-6
                    py-4
                    bg-white/14
                    backdrop-blur-sm
                    border border-white/80
                    rounded-[12px]
                    text-black
                    text-[16px]
                    placeholder:text-black/800
                    focus:outline-none
                    focus:ring-100
                    focus:ring-[#8BC34A]/25
                    transition-all
                    duration-300
                  "
                  placeholder="Confirm New Password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={loading}
                />
                <div className="absolute top-1/2 right-4 -translate-y-1/2 flex items-center text-black/60 pointer-events-none">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
              </div>

              {/* Reset Password Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="
                    w-full md:w-3/4 mx-auto
                    h-[56px]
                    rounded-[10px]
                    bg-gradient-to-r
                    from-[#8BC34A]
                    to-[#4CAF50]
                    text-black
                    text-[22px]
                    font-semibold
                    shadow-[0_6px_18px_rgba(76,175,80,0.24)]
                    hover:shadow-[0_8px_25px_rgba(76,175,80,0.4)]
                    hover:from-[#7CB342]
                    hover:to-[#43A047]
                    hover:scale-[1.03]
                    hover:-translate-y-[2px]
                    active:scale-[0.97]
                    transition-all
                    duration-300
                    ease-out
                    focus:outline-none
                    focus:ring-4
                    focus:ring-[#8BC34A]/40
                    focus:ring-offset-2
                    focus:ring-offset-transparent
                    disabled:opacity-60
                    disabled:cursor-not-allowed
                    disabled:hover:scale-100
                    disabled:hover:-translate-y-0
                    disabled:hover:shadow-[0_6px_18px_rgba(76,175,80,0.24)]
                    flex
                    items-center
                    justify-center
                    border border-white/20
                    relative
                    overflow-hidden
                    group
                  "
                >
                  {/* Shimmer effect on hover */}
                  <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></span>
                  
                  {loading ? (
                    <span className="flex items-center justify-center gap-3">
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Resetting Password...
                    </span>
                  ) : (
                    <span className="relative flex items-center gap-2">
                      <svg className="w-5 h-5 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      Reset Password
                    </span>
                  )}
                </button>
              </div>
            </form>

            {/* Back to Login Link */}
            <p className="mt-8 text-center text-[16px] text-black/90 font-medium">
              <Link href="/login" className="font-semibold text-white hover:underline underline-offset-2 transition-all">
                Back to Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}