import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, User, Briefcase, Home } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import FloatingInput from '../../components/common/FloatingInput';
import PremiumButton from '../../components/common/PremiumButton';
import GlassCard from '../../components/common/GlassCard';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer'); // 'customer', 'worker'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { isAuthenticated, role: userRole, loginCustomer, loginWorker } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      if (userRole === 'admin') navigate('/admin/dashboard', { replace: true });
      else if (userRole === 'worker') navigate('/worker/dashboard', { replace: true });
      else navigate('/customer/dashboard', { replace: true });
    }
  }, [isAuthenticated, userRole, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      let res;
      if (role === 'customer') {
        res = await loginCustomer({ email, password });
      } else {
        res = await loginWorker({ email, password });
      }

      if (res?.success) {
        showToast('Welcome Back!', 'Login successful.', 'success');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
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
          <p className="text-xs text-accent-main font-semibold">Login to your account</p>
        </div>

        <GlassCard hover={false} className="p-6 sm:p-8">
          {/* Role Switcher */}
          <div className="flex bg-white/50 p-1.5 rounded-full mb-6 border border-white/80">
            <button
              type="button"
              onClick={() => setRole('customer')}
              className={`flex-1 min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded-full text-xs font-semibold transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
                role === 'customer'
                  ? 'bg-accent-main text-white shadow-orange'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <User className="w-4 h-4" /> Customer
            </button>
            <button
              type="button"
              onClick={() => setRole('worker')}
              className={`flex-1 min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded-full text-xs font-semibold transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
                role === 'worker'
                  ? 'bg-accent-main text-white shadow-orange'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <Briefcase className="w-4 h-4" /> Worker
            </button>
          </div>

          {error && (
            <div className="mb-6 p-3.5 rounded-2xl bg-red-50/90 border border-red-200 text-xs text-[#B42318] font-semibold text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FloatingInput
              id="email"
              type="email"
              label="Email Address"
              icon={Mail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <FloatingInput
              id="password"
              type="password"
              label="Password"
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="inline-flex items-center min-h-[44px] px-2 text-xs font-semibold text-accent-main hover:underline"
              >
                Forgot Password?
              </Link>
            </div>

            <PremiumButton type="submit" variant="gold" fullWidth loading={loading} size="lg" icon={LogIn}>
              Login
            </PremiumButton>
          </form>

          <div className="mt-6 pt-5 border-t border-white/60 text-center">
            <p className="text-xs text-text-secondary font-medium">
              New here?{' '}
              <Link
                to={role === 'customer' ? '/register/customer' : '/register/worker'}
                className="text-accent-main hover:underline font-bold"
              >
                Create an account
              </Link>
            </p>
          </div>
        </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default Login;
