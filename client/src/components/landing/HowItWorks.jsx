import React, { useState, useEffect } from 'react';
import { Search, Calendar, MapPin, CheckCircle2 } from 'lucide-react';
import GlassCard from '../common/GlassCard';
import ScrollReveal from '../common/ScrollReveal';
import API from '../../services/api';

const HowItWorks = () => {
  const [settings, setSettings] = useState({
    howItWorksTitle: 'How Worklyn Works',
    howItWorksSubtitle: 'Get your home or office repairs solved in 4 simple steps',
    howItWorksSteps: [
      { step: '01', title: 'Smart Search', description: 'Enter what service you need or your location. Our smart matching system finds nearby verified experts.' },
      { step: '02', title: 'Compare & Book', description: 'View ratings, quotes, distance, and portfolio images. Chat directly with experts to discuss your job details.' },
      { step: '03', title: 'Real-Time Updates', description: 'Track the worker status live on Google Maps, chat in real-time, and get work updates.' },
      { step: '04', title: 'Service Done & Review', description: 'Pay directly after work completion, rate the professional, and leave a verified review.' },
    ],
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await API.get('/site/settings');
      if (res.success && res.data) {
        setSettings((prev) => ({
          howItWorksTitle: res.data.howItWorksTitle || prev.howItWorksTitle,
          howItWorksSubtitle: res.data.howItWorksSubtitle || prev.howItWorksSubtitle,
          howItWorksSteps: res.data.howItWorksSteps?.length > 0 ? res.data.howItWorksSteps : prev.howItWorksSteps,
        }));
      }
    } catch {
      // Fallback
    }
  };

  const icons = [Search, Calendar, MapPin, CheckCircle2];

  return (
    <section className="py-12 sm:py-16">
      <div className="container-responsive">
        <ScrollReveal>
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white/55 border border-white/80 text-xs font-semibold text-accent-main mb-3">
              Direct &amp; Simple
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-text-primary mb-2 tracking-tight">
              {settings.howItWorksTitle}
            </h2>
            <p className="text-sm text-text-secondary font-medium">
              {settings.howItWorksSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {settings.howItWorksSteps.map((step, i) => {
              const Icon = icons[i % icons.length];
              return (
                <GlassCard key={i} className="flex flex-col items-center text-center space-y-4 group">
                  <div className="w-16 h-16 rounded-2xl bg-white/65 border border-white/85 text-accent-main flex items-center justify-center shadow-xs group-hover:bg-accent-main group-hover:text-white transition-colors relative">
                    <Icon className="w-7 h-7" />
                    <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-accent-main text-white text-[11px] font-bold flex items-center justify-center border-2 border-white shadow-xs">
                      {step.step || `0${i + 1}`}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-base text-text-primary group-hover:text-accent-main transition-colors">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-text-secondary leading-relaxed font-medium">
                      {step.description}
                    </p>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default HowItWorks;
