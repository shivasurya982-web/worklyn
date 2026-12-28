import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, Search } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import GlassCard from '../../components/common/GlassCard';
import PremiumButton from '../../components/common/PremiumButton';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen min-h-dvh bg-transparent flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-24 relative z-10">
        <div className="text-center max-w-lg w-full mx-auto animate-fade-in">
          <div className="text-7xl sm:text-9xl font-extrabold leading-none select-none text-accent-main mb-4">
            404
          </div>

          <GlassCard hover={false} className="p-7 sm:p-8">
            <h1 className="text-2xl font-bold text-text-primary mb-2">
              Page Not Found
            </h1>
            <p className="text-sm text-text-secondary font-medium leading-relaxed mb-6">
              The page you&apos;re looking for doesn&apos;t exist or has been moved.
              Let&apos;s get you back to finding trusted local service workers!
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <PremiumButton
                type="button"
                variant="outline"
                icon={ArrowLeft}
                onClick={() => navigate(-1)}
              >
                Go Back
              </PremiumButton>
              <Link to="/" className="w-full sm:w-auto">
                <PremiumButton variant="gold" icon={Home} fullWidth>
                  Back to Home
                </PremiumButton>
              </Link>
              <Link to="/search" className="w-full sm:w-auto">
                <PremiumButton variant="glass" icon={Search} fullWidth>
                  Find a Worker
                </PremiumButton>
              </Link>
            </div>
          </GlassCard>
        </div>
      </main>
    </div>
  );
};

export default NotFound;
