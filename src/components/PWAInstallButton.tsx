import { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import type { Language } from '../types.ts';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall.ts';

interface PWAInstallButtonProps {
  lang: Language;
  compact?: boolean;
}

export function PWAInstallButton({ lang, compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-semibold transition-colors whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-2 text-xs w-full' : 'px-4 py-2.5 text-sm'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{lang === 'hi' ? 'फ़ोन में ऐप इंस्टॉल करें' : 'Install App'}</span>
      </button>
    );
  }

  // iOS Safari or desktop browsers where beforeinstallprompt isn't fired yet
  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4E6D8] bg-[#EDF7F0] hover:bg-[#DEF0E3] text-[#15803D] font-semibold transition-colors whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-2 text-xs w-full' : 'px-4 py-2.5 text-sm'
        }`}
      >
        <Smartphone className="w-4 h-4 shrink-0" />
        <span>
          {isIOS
            ? lang === 'hi'
              ? 'iPhone में इंस्टॉल करें'
              : 'Install on iPhone'
            : lang === 'hi'
            ? 'ऐप की तरह सेव करें'
            : 'Install as App'}
        </span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white border border-[#E6DFD3] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#1F241F]">
                {lang === 'hi' ? 'होम स्क्रीन पर जोड़ें' : 'Install RasoiSathi App'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg text-[#545D54] hover:bg-[#F5F1E8]"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-sm text-[#545D54] space-y-2 list-decimal pl-5">
                <li>
                  {lang === 'hi'
                    ? 'Safari के नीचे Share आइकन पर टैप करें।'
                    : 'Tap the Share button in the Safari toolbar.'}
                </li>
                <li>
                  {lang === 'hi'
                    ? 'नीचे स्क्रॉल करें और "Add to Home Screen" चुनें।'
                    : 'Scroll down and tap "Add to Home Screen".'}
                </li>
              </ol>
            ) : (
              <ol className="text-sm text-[#545D54] space-y-2 list-decimal pl-5">
                <li>
                  {lang === 'hi'
                    ? 'अपने ब्राउज़र (Chrome / Edge) के मेनू या एड्रेस बार में "Install" आइकन पर क्लिक करें।'
                    : 'Click the Install icon in your Chrome/Edge address bar, or open the browser menu and select "Install app" / "Add to Home Screen".'}
                </li>
                <li>
                  {lang === 'hi'
                    ? 'इंस्टॉल होने के बाद यह बिना एड्रेस बार के मोबाइल ऐप की तरह खुलेगा।'
                    : 'Once installed, RasoiSathi launches as a standalone app with offline recipe caching.'}
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 text-sm font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] rounded-xl transition-colors"
            >
              {lang === 'hi' ? 'ठीक है' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator({ lang }: { lang: Language }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-xl bg-[#7C2D12] text-white px-4 py-2 text-xs font-medium shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>
        {lang === 'hi'
          ? 'ऑफ़लाइन मोड — सहेजा गया डेटा दिखाया जा रहा है'
          : 'Offline mode — showing cached recipes & plans'}
      </span>
    </div>
  );
}
