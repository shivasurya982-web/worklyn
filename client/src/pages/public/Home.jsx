import React from 'react';
import { Navigate } from 'react-router-dom';
import {
  MessageSquare,
  Star,
  UserCheck,
  Search,
  CalendarCheck,
  Award,
  Users,
  Briefcase,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import HeroSection from '../../components/landing/HeroSection';
import StatsSection from '../../components/landing/StatsSection';
import FAQSection from '../../components/landing/FAQSection';
import GlassCard from '../../components/common/GlassCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ScrollReveal from '../../components/common/ScrollReveal';

const Home = () => {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  // Logged-in users are redirected to their dedicated dashboard
  if (isAuthenticated) {
    if (role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (role === 'worker') return <Navigate to="/worker/dashboard" replace />;
    return <Navigate to="/customer/dashboard" replace />;
  }

  return (
    <div className="min-h-screen min-h-dvh bg-transparent flex flex-col">
      <Navbar />
      <main className="flex-1 relative z-10">
        <HeroSection />
        <StatsSection />

        {/* Seamless Service Experience */}
        <section className="py-12 sm:py-16">
          <div className="container-responsive">
            <ScrollReveal>
              <div className="text-center max-w-2xl mx-auto mb-10">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/60 border border-white/85 text-xs font-semibold text-accent-main mb-3">
                  <Sparkles className="w-3.5 h-3.5" /> Seamless Experience
                </span>
                <h2 className="text-2xl sm:text-4xl font-bold text-text-primary tracking-tight">
                  How Customers Benefit
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                <GlassCard className="flex flex-col items-start group">
                  <div className="w-12 h-12 rounded-2xl bg-white/65 border border-white/85 text-accent-main flex items-center justify-center mb-5 shadow-xs group-hover:bg-accent-main group-hover:text-white transition-colors">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-lg text-text-primary mb-2 tracking-tight">
                    Connect &amp; Arrange
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed font-medium">
                    Connect with the worker and arrange your service easily.
                  </p>
                </GlassCard>

                <GlassCard className="flex flex-col items-start group">
                  <div className="w-12 h-12 rounded-2xl bg-white/65 border border-white/85 text-accent-main flex items-center justify-center mb-5 shadow-xs group-hover:bg-accent-main group-hover:text-white transition-colors">
                    <Star className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-lg text-text-primary mb-2 tracking-tight">
                    Rate &amp; Review
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed font-medium">
                    Share your experience and help others choose better workers.
                  </p>
                </GlassCard>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* What Workers Can Do */}
        <section className="py-12 sm:py-16">
          <div className="container-responsive">
            <ScrollReveal>
              <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/60 border border-white/85 text-xs font-semibold text-accent-main mb-3">
                  <Wrench className="w-3.5 h-3.5" /> What Workers Can Do
                </span>
                <h2 className="text-2xl sm:text-4xl font-bold text-text-primary tracking-tight">
                  Empowering Local Professionals
                </h2>
                <p className="text-sm text-text-secondary font-medium mt-2">
                  Everything you need to showcase your skills and get hired nearby.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Create Your Profile',
                    desc: 'Show your skills, experience, services, and portfolio.',
                    icon: UserCheck,
                  },
                  {
                    title: 'Get Discovered',
                    desc: 'Let customers find you based on your profession and location.',
                    icon: Search,
                  },
                  {
                    title: 'Connect With Customers',
                    desc: 'Chat directly with customers and understand their requirements.',
                    icon: MessageSquare,
                  },
                  {
                    title: 'Manage Bookings',
                    desc: 'Receive and manage service requests in one place.',
                    icon: CalendarCheck,
                  },
                  {
                    title: 'Build Your Reputation',
                    desc: 'Collect ratings and reviews and grow your professional presence.',
                    icon: Award,
                  },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <GlassCard key={idx} className="group flex flex-col">
                      <div className="w-12 h-12 rounded-2xl bg-white/65 border border-white/85 text-accent-main flex items-center justify-center mb-5 group-hover:bg-accent-main group-hover:text-white transition-colors shadow-xs">
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="font-bold text-base text-text-primary mb-2 group-hover:text-accent-main transition-colors tracking-tight">
                        {item.title}
                      </h3>
                      <p className="text-sm text-text-secondary leading-relaxed font-medium">
                        {item.desc}
                      </p>
                    </GlassCard>
                  );
                })}
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* One Platform. Two Opportunities. */}
        <section className="py-12 sm:py-16">
          <div className="container-responsive">
            <ScrollReveal>
              <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/60 border border-white/85 text-xs font-semibold text-accent-main mb-3">
                  <Star className="w-3.5 h-3.5" /> One Platform. Two Opportunities.
                </span>
                <h2 className="text-2xl sm:text-4xl font-bold text-text-primary tracking-tight">
                  One Platform. Two Opportunities.
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto">
                <GlassCard className="p-7 sm:p-9 flex flex-col justify-between group">
                  <div>
                    <div className="w-14 h-14 rounded-2xl bg-accent-main text-white flex items-center justify-center mb-6 shadow-orange">
                      <Users className="w-7 h-7" />
                    </div>
                    <span className="text-xs font-bold text-accent-main block mb-1.5">
                      For Customers
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold text-text-primary mb-3 tracking-tight">
                      Find the right professional for your work.
                    </h3>
                    <p className="text-sm text-text-secondary leading-relaxed font-medium">
                      Search, compare, and connect directly with verified local experts in seconds for any repair or maintenance task.
                    </p>
                  </div>
                </GlassCard>

                <GlassCard orangeBorder className="p-7 sm:p-9 flex flex-col justify-between group">
                  <div>
                    <div className="w-14 h-14 rounded-2xl bg-text-primary text-white flex items-center justify-center mb-6 shadow-sm">
                      <Briefcase className="w-7 h-7" />
                    </div>
                    <span className="text-xs font-bold text-accent-main block mb-1.5">
                      For Workers
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold text-text-primary mb-3 tracking-tight">
                      Find more customers and grow your local business.
                    </h3>
                    <p className="text-sm text-text-secondary leading-relaxed font-medium">
                      Join a trusted local network, receive direct job requests, showcase your portfolio, and double your monthly earnings.
                    </p>
                  </div>
                </GlassCard>
              </div>
            </ScrollReveal>
          </div>
        </section>

        <FAQSection />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
