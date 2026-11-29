import { CloudOff, RefreshCw } from 'lucide-react';
import type { AppLanguage } from '../types';
import { getTranslations } from '../utils/i18n';

interface OfflineBannerProps {
  isOffline: boolean;
  pendingCount: number;
  isSyncing: boolean;
  language?: AppLanguage;
  onSyncNow: () => void;
  onGoOnline: () => void;
}

export function OfflineBanner({
  isOffline,
  pendingCount,
  isSyncing,
  language = 'HINGLISH',
  onSyncNow,
  onGoOnline,
}: OfflineBannerProps) {
  if (!isOffline && pendingCount === 0) return null;
  const t = getTranslations(language);

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B45309]/30 bg-[#FEF3E2] px-4 py-3 text-[#78350F]"
    >
      <div className="flex items-start gap-3">
        {isOffline ? (
          <CloudOff className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
        ) : (
          <RefreshCw className={`mt-0.5 h-5 w-5 shrink-0 text-[#B45309] ${isSyncing ? 'animate-spin' : ''}`} />
        )}
        <div>
          <p className="text-sm font-semibold">
            {isOffline
              ? t.offlineBannerTitle
              : `${pendingCount} ${t.pendingSyncReadySuffix}`}
          </p>
          <p className="text-xs text-[#92400E]">
            {isOffline && pendingCount > 0
              ? `${pendingCount} · ${t.offlineWithQueueSub}`
              : isOffline
                ? t.offlineNoQueueSub
                : t.onlineReadyToSyncSub}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={isOffline ? onGoOnline : onSyncNow}
        disabled={isSyncing}
        className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-lg bg-[#B45309] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#92400E] whitespace-nowrap disabled:opacity-60"
      >
        {isOffline ? t.goOnlineBtn : isSyncing ? t.syncingText : t.retrySyncNowBtn}
      </button>
    </div>
  );
}

