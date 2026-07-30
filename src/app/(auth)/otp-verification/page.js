// app/otp-verification/page.js
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../../lib/axios';
import toast from 'react-hot-toast';

export default function OTPVerificationPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef([]);
  const email = typeof window !== 'undefined' ? sessionStorage.getItem('resetEmail') : null;

  useEffect(() => {
    // Redirect if no email in session
    if (typeof window !== 'undefined' && !email) {
      toast.error('Please start the password reset process again');
      router.push('/forgot-password');
      return;
    }

    // Auto-focus first input
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }

    // Start timer
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [email, router]);

  const handleChange = (index, value) => {
    // Only allow numbers
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(0, 1);
    setOtp(newOtp);

    // Auto-advance to next input
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Move back on backspace
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text');
    const otpDigits = pastedData.replace(/\D/g, '').slice(0, 6);
    
    if (otpDigits) {
      const newOtp = [...otp];
      for (let i = 0; i < otpDigits.length; i++) {
        newOtp[i] = otpDigits[i];
      }
      setOtp(newOtp);
      
      // Focus last filled input
      const lastIndex = Math.min(otpDigits.length - 1, 5);
      if (inputRefs.current[lastIndex]) {
        inputRefs.current[lastIndex].focus();
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const otpString = otp.join('');
    if (otpString.length < 6) {
      toast.error('Please enter the complete 6-digit OTP');
      return;
    }

    if (!email) {
      toast.error('Session expired. Please try again.');
      router.push('/forgot-password');
      return;
    }

    setLoading(true);

    try {
      // Replace with your actual API endpoint
      const response = await api.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/verify-otp`,
        {
          email,
          otp: otpString
        }
      );

      if (response.data.success) {
        // Store verification token or email for reset
        sessionStorage.setItem('otpVerified', 'true');
        toast.success('OTP verified successfully!');
        router.push('/reset-password');
      } else {
        toast.error(response.data.message || 'Invalid OTP. Please try again.');
        setOtp(['', '', '', '', '', '']);
        if (inputRefs.current[0]) {
          inputRefs.current[0].focus();
        }
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      toast.error(error.response?.data?.message || 'Failed to verify OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!canResend) return;
    
    setResendLoading(true);
    
    try {
      // Replace with your actual API endpoint
      const response = await api.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/resend-otp`,
        { email }
      );

      if (response.data.success) {
        toast.success('New OTP sent to your email!');
        setTimer(60);
        setCanResend(false);
        setOtp(['', '', '', '', '', '']);
        if (inputRefs.current[0]) {
          inputRefs.current[0].focus();
        }
        
        // Restart timer
        const interval = setInterval(() => {
          setTimer((prev) => {
            if (prev <= 1) {
              setCanResend(true);
              clearInterval(interval);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        toast.error(response.data.message || 'Failed to resend OTP');
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
      toast.error(error.response?.data?.message || 'Failed to resend OTP. Please try again.');
    } finally {
      setResendLoading(false);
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
            min-h-[500px]
            flex flex-col justify-center
            shadow-[0_8px_32px_rgba(0,0,0,0.28)]
            border border-white/10
          ">
            {/* Header */}
            <div className="text-left mb-8">
              <h1 className="text-[44px] font-bold text-black tracking-tight text-center">Verify OTP</h1>
              <p className="text-[16px] text-black/90 mt-1 text-center">
                Enter the 6-digit code sent to <br />
                <span className="font-semibold text-white">{email}</span>
              </p>
            </div>

            {/* OTP Input Form */}
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* OTP Inputs */}
              <div className="flex justify-between gap-2" onPaste={handlePaste}>
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    disabled={loading}
                    className="
                      w-14 h-16
                      text-center
                      text-2xl
                      font-bold
                      bg-white/14
                      backdrop-blur-sm
                      border border-white/80
                      rounded-[12px]
                      text-black
                      focus:outline-none
                      focus:ring-100
                      focus:ring-[#8BC34A]/25
                      transition-all
                      duration-300
                      disabled:opacity-50
                      disabled:cursor-not-allowed
                    "
                  />
                ))}
              </div>

              {/* Timer & Resend */}
              <div className="flex items-center justify-between text-black/90">
                <span className="text-sm">
                  {timer > 0 ? (
                    `Resend OTP in ${timer}s`
                  ) : (
                    <span className="text-red-500">OTP expired</span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={handleResendOTP}
                  disabled={!canResend || resendLoading}
                  className="
                    text-sm
                    font-medium
                    text-white
                    hover:underline
                    underline-offset-2
                    transition-all
                    disabled:opacity-50
                    disabled:cursor-not-allowed
                    disabled:hover:no-underline
                  "
                >
                  {resendLoading ? 'Sending...' : 'Resend OTP'}
                </button>
              </div>

              {/* Verify Button */}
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
                      Verifying...
                    </span>
                  ) : (
                    <span className="relative flex items-center gap-2">
                      <svg className="w-5 h-5 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                      Verify OTP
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