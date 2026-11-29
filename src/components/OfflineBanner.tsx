import { CloudOff, RefreshCw } from 'lucide-react';

interface OfflineBannerProps {
  isOffline: boolean;
  pendingCount: number;
  isSyncing: boolean;
  onSyncNow: () => void;
  onGoOnline: () => void;
}

export function OfflineBanner({
  isOffline,
  pendingCount,
  isSyncing,
  onSyncNow,
  onGoOnline,
}: OfflineBannerProps) {
  if (!isOffline && pendingCount === 0) return null;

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
              ? 'Internet Band Hai (Offline Mode Active)'
              : `${pendingCount} Pending ${pendingCount === 1 ? 'Entry' : 'Entries'} Sync Ke Liye Taiyaar`}
          </p>
          <p className="text-xs text-[#92400E]">
            {isOffline && pendingCount > 0
              ? `${pendingCount} confirmed entries safely queue mein hain. Online aate hi bina duplicate ke save hongi.`
              : isOffline
                ? 'Aap abhi bhi kaam jari rakh sakte hain — confirmed entries safe queue mein save hongi.'
                : 'Network wapas aa gaya hai. Safe sync karke shared database update karein.'}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={isOffline ? onGoOnline : onSyncNow}
        disabled={isSyncing}
        className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-lg bg-[#B45309] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#92400E] whitespace-nowrap disabled:opacity-60"
      >
        {isOffline ? 'Online Mode Karein' : isSyncing ? 'Syncing...' : 'Retry & Sync Now'}
      </button>
    </div>
  );
}
