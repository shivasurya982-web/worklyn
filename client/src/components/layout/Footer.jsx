import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, Heart } from 'lucide-react';
import API from '../../services/api';

const Footer = () => {
  const year = new Date().getFullYear();

  const [cmsSettings, setCmsSettings] = useState({
    footerCopyrightText: 'Worklyn. All rights reserved.',
  });

  useEffect(() => {
    API.get('/site/settings')
      .then((res) => {
        if (res.success && res.data) {
          setCmsSettings((prev) => ({ ...prev, ...res.data }));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="mt-16 sm:mt-24 relative z-10 pb-[env(safe-area-inset-bottom,0px)]">
      <div className="container-responsive pb-8">
        <div className="wl-glass p-7 sm:p-10">
          <div className="mb-8">
            <div className="max-w-2xl">
              <Link to="/" className="inline-flex items-center gap-2 mb-3 group">
                <span className="font-bold text-2xl text-text-primary tracking-tight group-hover:text-accent-main transition-colors">
                  Worklyn
                </span>
              </Link>
              <p className="text-sm text-text-secondary mb-5 leading-relaxed font-medium">
                Worklyn connects you with trusted local service professionals for all your home, office, and maintenance needs.
              </p>
              <div className="flex flex-wrap gap-3 text-xs font-semibold text-text-primary">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/55 border border-white/80">
                  <ShieldCheck className="w-4 h-4 text-[#147A4B]" />
                  Verified Professionals
                </span>
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/55 border border-white/80">
                  <Sparkles className="w-4 h-4 text-accent-main" />
                  Smart Local Matching
                </span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-text-secondary">
            <p>
              © {year} {cmsSettings.footerCopyrightText || 'Worklyn. All rights reserved.'}
            </p>
            <div className="flex items-center gap-1.5">
              <span>Made with</span>
              <Heart className="w-4 h-4 text-accent-main fill-accent-main" />
              <span>by Worklyn</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
