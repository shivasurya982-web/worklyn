import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone, ArrowRight, ShieldCheck, CheckCircle2, Home } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import FloatingInput from '../../components/common/FloatingInput';
import PremiumButton from '../../components/common/PremiumButton';
import GlassCard from '../../components/common/GlassCard';

const RegisterCustomer = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    securityHint: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const { isAuthenticated, role: userRole, registerCustomer } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      if (userRole === 'admin') navigate('/admin/dashboard', { replace: true });
      else if (userRole === 'worker') navigate('/worker/dashboard', { replace: true });
      else navigate('/customer/dashboard', { replace: true });
    }
  }, [isAuthenticated, userRole, navigate]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password || !formData.phone || !formData.securityHint) {
      setError('Please fill in all fields.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await registerCustomer(formData);
      if (res.success) {
        showToast('Success!', 'Account created successfully.', 'success');
        setIsSuccess(true);
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen min-h-dvh bg-transparent flex items-center justify-center p-4 sm:p-6">
        <GlassCard hover={false} className="max-w-md w-full p-7 sm:p-8 text-center space-y-5">
          <div className="w-16 h-16 bg-emerald-600/12 rounded-2xl flex items-center justify-center mx-auto border border-emerald-600/25">
            <CheckCircle2 className="w-8 h-8 text-[#147A4B]" />
          </div>
          <div className="space-y-1">
            <h2 className="font-bold text-xl text-text-primary">Welcome!</h2>
            <p className="text-sm text-text-secondary font-medium leading-relaxed">
              Your account is ready. You can now start booking services.
            </p>
          </div>
          <PremiumButton variant="gold" size="lg" fullWidth onClick={() => navigate('/customer/dashboard')}>
            Go to Dashboard
          </PremiumButton>
        </GlassCard>
      </div>
    );
  }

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
          <p className="text-xs text-accent-main font-semibold">Create Customer Account</p>
        </div>

        <GlassCard hover={false} className="p-6 sm:p-8">
          {error && (
            <div className="mb-6 p-3.5 rounded-2xl bg-red-50/90 border border-red-200 text-xs text-[#B42318] font-semibold text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FloatingInput id="name" label="Full Name" icon={User} value={formData.name} onChange={handleChange} required />
            <FloatingInput id="email" type="email" label="Email Address" icon={Mail} value={formData.email} onChange={handleChange} required />
            <FloatingInput id="phone" type="tel" label="Phone Number" icon={Phone} value={formData.phone} onChange={handleChange} required />
            <FloatingInput id="password" type="password" label="Password" icon={Lock} value={formData.password} onChange={handleChange} required />

            <div className="pt-3 border-t border-white/60">
              <label className="text-xs font-semibold text-accent-main ml-1 mb-2 block">
                Security Hint
              </label>
              <FloatingInput
                id="securityHint"
                type="text"
                label="Enter a secret word"
                icon={ShieldCheck}
                value={formData.securityHint}
                onChange={handleChange}
                required
              />
              <p className="text-xs text-text-muted mt-1.5 px-1 leading-relaxed font-medium">
                Required to recover your account if you forget your password.
              </p>
            </div>

            <div className="pt-2">
              <PremiumButton type="submit" variant="gold" fullWidth loading={loading} size="lg" icon={ArrowRight}>
                Create Account
              </PremiumButton>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-white/60 text-center">
            <p className="text-xs text-text-secondary font-medium">
              Already have an account?{' '}
              <Link to="/login" className="text-accent-main hover:underline font-bold">
                Login
              </Link>
            </p>
          </div>
        </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default RegisterCustomer;
