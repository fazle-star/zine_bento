import React, { useEffect, useState } from 'react';
import { BarChart3, Crown, MousePointerClick, Eye, Percent, X } from 'lucide-react';
import type { AnalyticsSummary, AuthSession, BentoBlock } from '../../types/bento';
import { buildSampleAnalytics } from '../../utils/bentoLogic';

interface DonutAnalyticsProps {
  isOpen: boolean;
  onClose: () => void;
  authSession: AuthSession | null;
  blocks: BentoBlock[];
}

export function DonutAnalytics({
  isOpen,
  onClose,
  authSession,
  blocks,
}: DonutAnalyticsProps) {
  const [summary, setSummary] = useState<AnalyticsSummary>(() =>
    buildSampleAnalytics(blocks)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (!authSession) {
      setSummary(buildSampleAnalytics(blocks));
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch('/api/analytics/me', {
      headers: {
        Authorization: `Bearer ${authSession.token}`,
      },
    })
      .then(async (res) => {
        const data = (await res.json()) as AnalyticsSummary & { error?: string };
        if (!res.ok) throw new Error(data.error || 'Could not load analytics.');
        if (!cancelled) setSummary(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Analytics unavailable.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, authSession, blocks]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const totalForChart = summary.totalClicks > 0 ? summary.totalClicks : 1;

  let cumulativeOffset = 0;
  const segments = summary.breakdown
    .filter((item) => item.clicks > 0)
    .map((item) => {
      const fraction = item.clicks / totalForChart;
      const strokeLength = fraction * circumference;
      const offset = cumulativeOffset;
      cumulativeOffset += strokeLength;
      return {
        ...item,
        fraction,
        strokeLength,
        offset,
      };
    });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="analytics-modal-title"
    >
      <div className="w-full max-w-2xl rounded-[24px] bg-[#F4F4F2] text-[#141414] border-2 border-[#141414] shadow-[6px_6px_0px_#141414] p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#6D28D9]">
              <BarChart3 className="w-4 h-4" />
              <span>
                {summary.isSample
                  ? 'Preview Analytics · Guest Mode'
                  : `Live Stats · @${summary.username}`}
              </span>
            </div>
            <h2 id="analytics-modal-title" className="text-2xl font-extrabold tracking-tight mt-0.5">
              Corner Click Performance
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close analytics modal"
            className="p-2 rounded-xl border-2 border-[#141414] bg-white hover:bg-[#D4FF33] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {loading && (
          <div className="py-10 text-center text-sm font-bold opacity-70">
            Loading live click metrics...
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-xl bg-red-100 border border-red-400 text-xs font-bold text-red-800"
          >
            {error}
          </div>
        )}

        {!loading && (
          <>
            {/* Top 3 KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              <div className="p-4 rounded-2xl bg-white border-2 border-[#141414]">
                <div className="flex items-center justify-between text-xs font-extrabold uppercase opacity-70">
                  <span>Page Views</span>
                  <Eye className="w-4 h-4" />
                </div>
                <div className="text-2xl font-extrabold mt-1 tabular-nums">
                  {summary.totalViews.toLocaleString()}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#D4FF33] border-2 border-[#141414]">
                <div className="flex items-center justify-between text-xs font-extrabold uppercase">
                  <span>Total Clicks</span>
                  <MousePointerClick className="w-4 h-4" />
                </div>
                <div className="text-2xl font-extrabold mt-1 tabular-nums">
                  {summary.totalClicks.toLocaleString()}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#B469FF] border-2 border-[#141414]">
                <div className="flex items-center justify-between text-xs font-extrabold uppercase">
                  <span>Click-Through</span>
                  <Percent className="w-4 h-4" />
                </div>
                <div className="text-2xl font-extrabold mt-1 tabular-nums">
                  {summary.ctr}%
                </div>
              </div>
            </div>

            {/* Donut Chart + Click Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 flex flex-col items-center justify-center p-4 rounded-2xl bg-[#141414] text-[#F4F4F2] border-2 border-[#141414]">
                <div className="relative w-44 h-44 flex items-center justify-center">
                  <svg
                    viewBox="0 0 180 180"
                    className="w-full h-full -rotate-90"
                    role="img"
                    aria-label="Donut chart of clicks per block"
                  >
                    <circle
                      cx="90"
                      cy="90"
                      r={radius}
                      fill="none"
                      stroke="#2A2A2A"
                      strokeWidth="24"
                    />
                    {segments.map((seg) => (
                      <circle
                        key={seg.blockId}
                        cx="90"
                        cy="90"
                        r={radius}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="24"
                        strokeDasharray={`${seg.strokeLength} ${circumference}`}
                        strokeDashoffset={-seg.offset}
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-extrabold tabular-nums">
                      {summary.totalClicks}
                    </span>
                    <span className="text-[11px] font-bold uppercase opacity-75">
                      Clicks
                    </span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-7 space-y-3">
                {summary.topBlock && (
                  <div className="p-3.5 rounded-2xl bg-[#D4FF33]/40 border-2 border-[#141414] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Crown className="w-5 h-5 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[11px] font-extrabold uppercase">
                          Top Performing Card
                        </div>
                        <div className="text-sm font-extrabold truncate">
                          {summary.topBlock.title}
                        </div>
                      </div>
                    </div>
                    <span className="text-sm font-extrabold tabular-nums shrink-0">
                      {summary.topBlock.clicks} clicks
                    </span>
                  </div>
                )}

                {summary.breakdown.length === 0 ? (
                  <p className="text-sm font-medium opacity-75 py-4">
                    Add clickable links or media tiles to view per-block stats.
                  </p>
                ) : (
                  <ul className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {summary.breakdown.map((item) => (
                      <li
                        key={item.blockId}
                        className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-white border border-[#141414]/20"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-3 h-3 rounded-sm border border-[#141414] shrink-0"
                            style={{ backgroundColor: item.color }}
                            aria-hidden="true"
                          />
                          <span className="text-xs sm:text-sm font-bold truncate">
                            {item.title}
                          </span>
                        </div>
                        <span className="text-xs sm:text-sm font-extrabold tabular-nums shrink-0">
                          {item.clicks}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {summary.isSample && (
              <p className="mt-5 text-xs font-bold text-[#141414]/70 text-center">
                Showing sample preview numbers. Claim your username to collect live visitor views and link clicks.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
