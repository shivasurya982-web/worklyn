import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ShieldCheck, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle, Home } from 'lucide-react';
import FloatingInput from '../../components/common/FloatingInput';
import PremiumButton from '../../components/common/PremiumButton';
import GlassCard from '../../components/common/GlassCard';
import API from '../../services/api';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: Identifier, 2: Verification, 3: Reset, 4: Success
  const [role, setRole] = useState('customer');
  const [identifier, setIdentifier] = useState('');
  const [hint, setHint] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleCheckAccount = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) return setError('Please enter your email or phone.');

    setLoading(true);
    setError('');
    try {
      const res = await API.post('/auth/check-account', { identifier, role });
      if (res.success) setStep(2);
    } catch (err) {
      setError(err.message || 'Account not found.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyHint = async (e) => {
    e.preventDefault();
    if (!hint.trim()) return setError('Please enter your secret word.');

    setLoading(true);
    setError('');
    try {
      const res = await API.post('/auth/verify-hint', { identifier, hint, role });
      if (res.success) setStep(3);
    } catch (err) {
      setError('Wrong word. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) return setError('Password must be at least 6 characters.');
    if (newPassword !== confirmPassword) return setError('Passwords do not match.');

    setLoading(true);
    setError('');
    try {
      const res = await API.post('/auth/reset-password-hint', { identifier, hint, newPassword, role });
      if (res.success) setStep(4);
    } catch (err) {
      setError(err.message || 'Could not change password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen min-h-dvh bg-transparent flex flex-col overflow-x-clip">
      {/* Top Bar */}
      <div className="container-responsive pt-[max(1rem,env(safe-area-inset-top,0px))] pb-2 relative z-20 shrink-0">
        <Link
          to="/"
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 wl-glass !rounded-full text-text-primary text-xs font-semibold hover:bg-white/75 transition-transform duration-[120ms] active:scale-[0.97]"
        >
          <Home className="w-4 h-4 text-accent-main shrink-0" />
          <span>Home</span>
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 pb-[max(2rem,env(safe-area-inset-bottom,0px))] relative z-10">
        <div className="max-w-md w-full animate-fade-in">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2 mb-2">
            <img src="/logo.png" alt="Worklyn Logo" className="h-10 w-auto object-contain mx-auto" />
          </Link>
          <p className="text-xs text-accent-main font-semibold">Forgot Password?</p>
        </div>

        <GlassCard hover={false} className="p-6 sm:p-8">
          {error && (
            <div className="mb-6 p-3.5 rounded-2xl bg-red-50/90 border border-red-200 text-xs text-[#B42318] font-semibold text-center flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleCheckAccount} className="space-y-4">
              <div className="flex bg-white/50 p-1.5 rounded-full border border-white/80">
                <button
                  type="button"
                  onClick={() => setRole('customer')}
                  className={`flex-1 min-h-[44px] py-2.5 rounded-full text-xs font-semibold transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
                    role === 'customer' ? 'bg-accent-main text-white shadow-orange' : 'text-text-secondary'
                  }`}
                >
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => setRole('worker')}
                  className={`flex-1 min-h-[44px] py-2.5 rounded-full text-xs font-semibold transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
                    role === 'worker' ? 'bg-accent-main text-white shadow-orange' : 'text-text-secondary'
                  }`}
                >
                  Worker
                </button>
              </div>
              <p className="text-xs text-text-secondary text-center leading-relaxed font-medium px-2">
                Enter your email or phone to find your account.
              </p>
              <FloatingInput
                label="Email or Phone Number"
                icon={Mail}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
              <PremiumButton type="submit" variant="gold" fullWidth loading={loading} icon={ArrowRight}>
                Find Account
              </PremiumButton>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleVerifyHint} className="space-y-5 animate-fade-in">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-white/65 rounded-2xl flex items-center justify-center mx-auto border border-white/85 shadow-xs">
                  <ShieldCheck className="w-6 h-6 text-accent-main" />
                </div>
                <h3 className="font-bold text-base text-text-primary">Security Question</h3>
                <p className="text-xs text-text-secondary font-medium leading-relaxed">
                  What is the secret word you set when you registered?
                </p>
              </div>
              <FloatingInput
                label="Enter secret word"
                icon={ShieldCheck}
                value={hint}
                onChange={(e) => setHint(e.target.value)}
                required
              />
              <div className="flex gap-3">
                <PremiumButton
                  type="button"
                  variant="outline"
                  onClick={() => setStep(1)}
                  icon={ArrowLeft}
                  className="flex-1"
                >
                  Back
                </PremiumButton>
                <PremiumButton type="submit" variant="gold" fullWidth loading={loading} className="flex-[2]">
                  Verify Word
                </PremiumButton>
              </div>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-4 animate-fade-in">
              <div className="text-center">
                <h3 className="font-bold text-base text-text-primary">Set New Password</h3>
                <p className="text-xs font-medium text-text-muted mt-0.5">
                  Enter your new password below.
                </p>
              </div>
              <div className="space-y-3.5">
                <FloatingInput
                  label="New Password"
                  type="password"
                  icon={Lock}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                <FloatingInput
                  label="Confirm New Password"
                  type="password"
                  icon={Lock}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
              <PremiumButton type="submit" variant="gold" fullWidth loading={loading} icon={CheckCircle2}>
                Change Password
              </PremiumButton>
            </form>
          )}

          {step === 4 && (
            <div className="text-center py-4 space-y-5 animate-fade-in">
              <div className="w-14 h-14 bg-emerald-600/12 rounded-2xl flex items-center justify-center mx-auto border border-emerald-600/25">
                <CheckCircle2 className="w-7 h-7 text-[#147A4B]" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-lg text-text-primary">Password Updated!</h3>
                <p className="text-xs text-text-secondary font-medium leading-relaxed px-2">
                  Your password has been changed. You can now login with your new password.
                </p>
              </div>
              <PremiumButton variant="gold" fullWidth onClick={() => navigate('/login')}>
                Login Now
              </PremiumButton>
            </div>
          )}

          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="text-xs font-semibold text-accent-main hover:underline inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Login
            </Link>
          </div>
        </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
