import React, { useEffect, useState } from 'react';
import { Download, Smartphone, X, WifiOff } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    install,
  };
}

export const PWAInstallButton: React.FC<{
  onOpenPlayStoreGuide?: () => void;
  lang?: 'en' | 'ta';
}> = ({ onOpenPlayStoreGuide, lang = 'en' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  const isEn = lang === 'en';

  return (
    <>
      <button
        type="button"
        onClick={async () => {
          if (isInstallable) {
            await install();
          } else if (onOpenPlayStoreGuide) {
            onOpenPlayStoreGuide();
          } else {
            setShowModal(true);
          }
        }}
        className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>{isEn ? 'Install App' : 'ஆப் டவுன்லோட்'}</span>
      </button>

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 border border-slate-200 shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="pwa-install-title" className="text-base font-bold text-slate-900">
                    {isEn
                      ? 'Install Victory Mathematics App'
                      : 'Victory Institute ஆப் டவுன்லோட்'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Google Play Store / Android & iOS Home Screen Install
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close install guide"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs text-slate-700 leading-relaxed">
              {isIOS ? (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="font-semibold text-slate-900 mb-1">
                    iPhone / iPad (Safari):
                  </p>
                  <p>
                    {isEn ? (
                      <>
                        1. Tap the <strong>Share</strong> icon in Safari.
                        <br />
                        2. Select <strong>Add to Home Screen</strong> to install the app.
                      </>
                    ) : (
                      <>
                        1. Safari-யில் கீழே உள்ள <strong>Share</strong> பொத்தானை அழுத்தவும்.
                        <br />
                        2. <strong>Add to Home Screen</strong> என்பதைத் தெரிவு செய்து இன்ஸ்டால் செய்யவும்.
                      </>
                    )}
                  </p>
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="font-semibold text-slate-900 mb-1">
                    Android / Chrome & Google Play (TWA):
                  </p>
                  <p>
                    {isEn ? (
                      <>
                        1. Click <strong>Install App / Add to Home Screen</strong> from your browser menu.
                        <br />
                        2. Built as a Progressive Web App (PWA) ready for Google Play Store packaging.
                      </>
                    ) : (
                      <>
                        1. உங்கள் உலாவியின் (Chrome) வலது மேல் மூலையில் உள்ள மெனுவில்{' '}
                        <strong>Install App / Add to Home screen</strong> என்பதை கிளிக் செய்யவும்.
                        <br />
                        2. இந்த ஆப் PWA தரத்தில் உருவாக்கப்பட்டுள்ளதால் Google Play Store-இல் பதிவேற்றத் தயாராக உள்ளது.
                      </>
                    )}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
              >
                {isEn ? 'Close' : 'மூடுக'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
      <WifiOff className="w-4 h-4" />
      <span>Offline Mode — Showing cached class materials</span>
    </div>
  );
};
