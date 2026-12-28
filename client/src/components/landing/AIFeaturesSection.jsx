import React, { useState, useEffect } from 'react';
import { FileText, Sparkles, Navigation, ShieldCheck, MessageSquare, BarChart2 } from 'lucide-react';
import GlassCard from '../common/GlassCard';
import ScrollReveal from '../common/ScrollReveal';
import API from '../../services/api';

const AIFeaturesSection = () => {
  const [settings, setSettings] = useState({
    aiSectionTitle: 'Smart Technology for Better Service',
    aiSectionSubtitle: 'Worklyn uses intelligent tools to make hiring fast and reliable.',
    aiFeaturesList: [
      { title: 'Perfect Matching', description: 'Our smart system finds workers based on their location, ratings, experience, and current availability.' },
      { title: 'Easy Search', description: 'Search for what you need using simple words like "fix my AC" or "plumber near me" to get instant results.' },
      { title: 'Location Tracking', description: 'See where workers are on a map, how far they have to travel, and if they cover your neighborhood.' },
      { title: 'Worker ID Checks', description: 'We check every worker\'s ID and certificates before they can start taking jobs on our app.' },
      { title: 'Live Chat', description: 'Send instant messages, see when someone is typing, and get read receipts for better communication.' },
      { title: 'Progress Tracking', description: 'Keep track of your bookings, payments, and history all in one easy-to-use dashboard.' },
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
          aiSectionTitle: res.data.aiSectionTitle || prev.aiSectionTitle,
          aiSectionSubtitle: res.data.aiSectionSubtitle || prev.aiSectionSubtitle,
          aiFeaturesList: res.data.aiFeaturesList?.length > 0 ? res.data.aiFeaturesList : prev.aiFeaturesList,
        }));
      }
    } catch {
      // Fallback
    }
  };

  const icons = [Sparkles, FileText, Navigation, ShieldCheck, MessageSquare, BarChart2];

  return (
    <section className="py-12 sm:py-16">
      <div className="container-responsive">
        <ScrollReveal>
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white/55 border border-white/80 text-xs font-semibold text-accent-main mb-3">
              Features
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-text-primary tracking-tight mb-3">
              {settings.aiSectionTitle}
            </h2>
            <p className="text-sm text-text-secondary font-medium">
              {settings.aiSectionSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {settings.aiFeaturesList.map((feature, i) => {
              const Icon = icons[i % icons.length];
              return (
                <GlassCard key={i} className="group">
                  <div className="w-12 h-12 rounded-2xl bg-white/65 border border-white/85 text-accent-main flex items-center justify-center mb-5 group-hover:bg-accent-main group-hover:text-white transition-colors shadow-xs">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-base text-text-primary mb-2 tracking-tight group-hover:text-accent-main transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed font-medium">
                    {feature.description}
                  </p>
                </GlassCard>
              );
            })}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default AIFeaturesSection;
