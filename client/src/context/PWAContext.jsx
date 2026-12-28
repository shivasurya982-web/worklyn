import React, { createContext, useContext, useState, useEffect } from 'react';
import { Download, Monitor, Smartphone } from 'lucide-react';
import Modal from '../components/common/Modal';
import PremiumButton from '../components/common/PremiumButton';

const PWAContext = createContext(null);

export const PWAProvider = ({ children }) => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showInstructionModal, setShowInstructionModal] = useState(false);

  useEffect(() => {
    // Check if app is running in standalone mode
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true ||
      document.referrer.includes('android-app://');

    if (isStandalone) {
      setIsInstalled(true);
    }

    // Listen for display mode changes
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (e) => {
      if (e.matches) {
        setIsInstalled(true);
        setIsInstallable(false);
      }
    };
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleDisplayModeChange);
    }

    // Capture beforeinstallprompt event
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    // Capture appinstalled event
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
      setShowInstructionModal(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleDisplayModeChange);
      }
    };
  }, []);

  const installApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setIsInstallable(false);
      }
      setDeferredPrompt(null);
    } else {
      // Browser does not support direct installation prompt or prompt hasn't fired yet
      setShowInstructionModal(true);
    }
  };

  return (
    <PWAContext.Provider
      value={{
        isInstallable,
        isInstalled,
        installApp,
        showInstructionModal,
        setShowInstructionModal,
      }}
    >
      {children}

      {/* Fallback Instruction Modal for Manual Installation */}
      <Modal
        isOpen={showInstructionModal}
        onClose={() => setShowInstructionModal(false)}
        title="Install Worklyn App"
        maxWidth="max-w-md"
      >
        <div className="space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-white/70 border border-white/85 text-accent-main flex items-center justify-center shadow-xs">
            <Download className="w-6 h-6" />
          </div>

          <p className="text-sm text-text-secondary leading-relaxed font-medium">
            Install Worklyn as an app on your computer or mobile device for faster access and a full-screen experience.
          </p>

          <div className="space-y-3.5 text-xs text-text-secondary bg-white/55 p-4 rounded-[20px] border border-white/80">
            <div className="flex items-start gap-3">
              <Monitor className="w-4 h-4 text-accent-main shrink-0 mt-0.5" />
              <div>
                <strong className="block text-text-primary font-bold">
                  Chrome / Edge / Desktop:
                </strong>
                Look for the <strong>Install</strong> icon in your browser&apos;s address bar or open the browser menu and select <strong>Install Worklyn</strong>.
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Smartphone className="w-4 h-4 text-accent-main shrink-0 mt-0.5" />
              <div>
                <strong className="block text-text-primary font-bold">
                  Mobile (Android / Safari):
                </strong>
                Tap <strong>Share</strong> or the browser menu and select{' '}
                <strong>&quot;Add to Home Screen&quot;</strong> or <strong>&quot;Install App&quot;</strong>.
              </div>
            </div>
          </div>

          <PremiumButton
            type="button"
            variant="gold"
            size="lg"
            fullWidth
            onClick={() => setShowInstructionModal(false)}
          >
            Got It
          </PremiumButton>
        </div>
      </Modal>
    </PWAContext.Provider>
  );
};

export const usePWA = () => {
  const context = useContext(PWAContext);
  if (!context) {
    throw new Error('usePWA must be used within a PWAProvider');
  }
  return context;
};
