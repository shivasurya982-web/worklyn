import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import API from '../../services/api';
import { getImageUrl } from '../../utils/imageUtils';

const HeroSection = () => {
  const [settings, setSettings] = useState({
    announcementText: 'Verified Local Service Marketplace',
    heroTitle: 'Find & Book Trusted Local Workers In Seconds',
    heroSubtitle:
      'Worklyn connects you with verified electricians, plumbers, carpenters, mechanics, and technicians nearby — powered by smart local matching.',
    heroBannerImage: '',
  });

  const [bannerError, setBannerError] = useState(false);

  const fetchData = async () => {
    try {
      const [settingsRes] = await Promise.all([API.get('/site/settings')]);

      if (settingsRes.success && settingsRes.data) {
        setSettings((prev) => ({ ...prev, ...settingsRes.data }));
      }
    } catch {
      // Keep defaults
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <section className="relative pt-24 sm:pt-28 pb-10 sm:pb-14">
      <div className="container-responsive relative z-10 w-full">
        {settings.heroBannerImage && !bannerError && (
          <div className="mb-8 max-w-5xl mx-auto wl-glass p-2 overflow-hidden group">
            <img
              src={getImageUrl(settings.heroBannerImage)}
              alt="Hero Banner"
              onError={() => setBannerError(true)}
              className="w-full max-h-[360px] object-cover rounded-[22px] transition-transform duration-300 group-hover:scale-[1.01]"
            />
          </div>
        )}

        <div className="wl-glass p-7 sm:p-12 text-center max-w-4xl mx-auto animate-fade-in">
          {settings.announcementText && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/65 border border-white/85 text-xs font-semibold text-accent-main mb-5 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-accent-main" />
              <span>{settings.announcementText}</span>
            </div>
          )}

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-text-primary tracking-tight mb-4 leading-tight">
            {settings.heroTitle.split(' ').map((word, i) => (
              <span
                key={i}
                className={i % 3 === 2 ? 'text-accent-main' : ''}
              >
                {word}{' '}
              </span>
            ))}
          </h1>

          <p className="text-sm sm:text-base text-text-secondary leading-relaxed max-w-2xl mx-auto font-medium">
            {settings.heroSubtitle}
          </p>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
