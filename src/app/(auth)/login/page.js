// src/app/(auth)/login/page.js
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../../lib/axios';
import { useAuth } from '../../../context/AuthContext';
import toast from 'react-hot-toast';
import { getRememberMe } from '../../../utils/tokenUtils';

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMeState] = useState(false);
  const [errors, setErrors] = useState({ username: '', password: '' });
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });

  useEffect(() => {
    const savedRememberMe = getRememberMe();
    setRememberMeState(savedRememberMe);

    if (!authLoading && isAuthenticated()) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router, authLoading]);

  const validateForm = () => {
    let isValid = true;
    const newErrors = { username: '', password: '' };

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
      isValid = false;
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
      isValid = false;
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  // When logging in, make sure rememberMe is passed correctly
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const response = await api.post('/api/auth/login', {
        username: formData.username,
        password: formData.password
      });

      const { token, user } = response.data;

      if (token && user) {
        // Pass rememberMe to the login function
        login(user, token, rememberMe);
        toast.success('Welcome back! 🎉');
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error(error.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#8BC34A] border-t-transparent"></div>
      </div>
    );
  }

  if (isAuthenticated()) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-[url('/login-bg4.jpeg')] bg-cover bg-center relative">
      <div className="absolute inset-0 bg-black/10 backdrop-blur-[6px]" />

      <div className="w-full max-w-[500px] animate-fadeIn relative z-10">
        <div className="relative">
          <div className="absolute inset-0 rounded-[28px] border-2 border-white/80 pointer-events-none blur-[0.2px] shadow-[0_0_10px_rgba(255,255,255,0.3)]" />

          <div className="relative bg-white/5 backdrop-blur-[10px] rounded-[28px] p-10 md:p-14 min-h-[520px] flex flex-col justify-center shadow-[0_8px_32px_rgba(0,0,0,0.28)] border border-white/10">
            {/* Header */}
            <div className="text-left mb-8">
              <h1 className="text-[44px] font-bold text-black tracking-tight text-center">Login</h1>
              <p className="text-[16px] text-black/90 mt-1 text-center">Welcome back please login to your account</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Username Field */}
              <div className="relative">
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  className={`w-full px-6 py-4 bg-white/14 backdrop-blur-sm border ${errors.username ? 'border-red-500' : 'border-white/80'} rounded-[12px] text-black text-[16px] placeholder:text-black/800 focus:outline-none focus:ring-100 focus:ring-[#8BC34A]/25 transition-all duration-300`}
                  placeholder="Username"
                  value={formData.username}
                  onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                  disabled={loading}
                />
                <div className="absolute top-1/2 right-4 -translate-y-1/2 flex items-center text-black/60 pointer-events-none">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                {errors.username && <p className="text-red-500 text-sm mt-1">{errors.username}</p>}
              </div>

              {/* Password Field */}
              <div className="relative overflow-visible">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  className={`w-full pl-7 pr-14 py-4 bg-white/14 backdrop-blur-sm border ${errors.password ? 'border-red-500' : 'border-white/80'} rounded-[12px] text-black text-[16px] placeholder:text-black/800 focus:outline-none focus:ring-100 focus:ring-[#8BC34A]/25 transition-all duration-300`}
                  placeholder="Password"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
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
                {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-3 cursor-pointer text-white/90 text-[15px]">
                  <span className="relative w-5 h-5 rounded-md bg-white/5 border border-white/20 flex items-center justify-center transition-all hover:bg-white/10">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMeState(e.target.checked)}
                      className="opacity-0 absolute w-full h-full cursor-pointer"
                    />
                    {rememberMe && (
                      <svg className="w-3.5 h-3.5 text-[#1b4332]" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 00-1.414-1.414L8 11.172 4.707 7.879a1 1 0 10-1.414 1.414l4 4a1 1 0 001.414 0l8-8z" clipRule="evenodd" />
                      </svg>
                    )}
                  </span>
                  <span className="font-medium text-black/90">Remember me</span>
                </label>
                <Link href="/forgot-password" className="text-[15px] font-medium text-black/90 hover:text-white transition-colors hover:underline">
                  Forgot password?
                </Link>
              </div>

              {/* Login Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full md:w-3/4 mx-auto h-[56px] rounded-[10px] bg-gradient-to-r from-[#8BC34A] to-[#4CAF50] text-black text-[22px] font-semibold shadow-[0_6px_18px_rgba(76,175,80,0.24)] hover:shadow-[0_8px_25px_rgba(76,175,80,0.4)] hover:from-[#7CB342] hover:to-[#43A047] hover:scale-[1.03] hover:-translate-y-[2px] active:scale-[0.97] transition-all duration-300 ease-out focus:outline-none focus:ring-4 focus:ring-[#8BC34A]/40 focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:-translate-y-0 disabled:hover:shadow-[0_6px_18px_rgba(76,175,80,0.24)] flex items-center justify-center border border-white/20 relative overflow-hidden group"
                >
                  <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></span>

                  {loading ? (
                    <span className="flex items-center justify-center gap-3">
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Signing in...
                    </span>
                  ) : (
                    <span className="relative flex items-center gap-2">
                      <svg className="w-5 h-5 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                      </svg>
                      Login
                    </span>
                  )}
                </button>
              </div>
            </form>

            {/* Register Link */}
            <p className="mt-8 text-center text-[16px] text-black/90 font-medium">
              Don't have an account?{' '}
              <Link href="/register" className="font-semibold text-white hover:underline underline-offset-2 transition-all">
                Signup
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}