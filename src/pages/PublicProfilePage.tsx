import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, QrCode, Sparkles } from 'lucide-react';
import type { PageConfig } from '../types/bento';
import { BentoCard } from '../components/editor/BentoCard';
import { QrShareModal } from '../components/editor/QrShareModal';
import { DiscordProfileCard } from '../components/profile/DiscordProfileCard';
import { BrandLogo } from '../components/common/BrandLogo';
import { useBentoStore } from '../hooks/useBentoStore';
import { buildRemixDraft } from '../utils/bentoLogic';

export function PublicProfilePage() {
  const params = useParams<{ handle?: string; username?: string }>();
  const navigate = useNavigate();
  const store = useBentoStore();
  const rawParam = params.username ?? params.handle ?? '';
  const cleanUsername = rawParam.trim().toLowerCase().replace(/^@/, '');

  const [pageState, setPageState] = useState<PageConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    if (!cleanUsername) {
      setNotFoundError('Profile handle not specified.');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setNotFoundError(null);

    fetch(`/api/p/${encodeURIComponent(cleanUsername)}`)
      .then(async (res) => {
        const data = (await res.json()) as {
          username?: string;
          pageState?: PageConfig;
          error?: string;
        };
        if (!res.ok || !data.pageState) {
          throw new Error(data.error || 'Creator page not found.');
        }
        if (!cancelled) {
          setPageState(data.pageState);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setNotFoundError(err instanceof Error ? err.message : 'Profile not found.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [cleanUsername]);

  const handleTrackClick = (blockId: string) => {
    const payload = JSON.stringify({ username: cleanUsername, blockId });
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const ok = navigator.sendBeacon(
          '/api/track/click',
          new Blob([payload], { type: 'application/json' })
        );
        if (ok) return;
      }
      void fetch('/api/track/click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      });
    } catch {
      // Non-blocking analytics beacon
    }
  };

  const handleRemixLayout = () => {
    if (!pageState) return;
    const remixed = buildRemixDraft(pageState, cleanUsername);
    store.applyRemixedConfig(remixed);
    navigate('/?autostart=1&remixed=1', { state: { remixToast: true } });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#141414] text-[#F4F4F2] flex items-center justify-center p-6">
        <div className="px-6 py-4 rounded-2xl border-2 border-[#D4FF33] text-sm font-extrabold">
          Loading @{cleanUsername}...
        </div>
      </div>
    );
  }

  if (notFoundError || !pageState) {
    return (
      <div className="min-h-screen bg-[#F4F4F2] text-[#141414] bg-dot-grid flex items-center justify-center p-6">
        <div className="max-w-md w-full p-8 rounded-[24px] bg-white border-2 border-[#141414] shadow-[6px_6px_0px_#141414] text-center space-y-4">
          <div className="ripped-tape inline-block bg-[#B469FF] border border-[#141414] px-3 py-1 text-xs font-extrabold uppercase">
            Unclaimed Corner
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            @{cleanUsername || 'unknown'} is available
          </h1>
          <p className="text-sm text-[#141414]/80">{notFoundError}</p>
          <Link
            to="/?autostart=1"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[4px_4px_0px_#141414] text-sm font-extrabold"
          >
            <Sparkles className="w-4 h-4" />
            <span>Build &amp; Claim @{cleanUsername || 'yours'}</span>
          </Link>
        </div>
      </div>
    );
  }

  const isDark = pageState.themeMode === 'dark';
  const isDotGrid = pageState.bgPattern === 'dot_grid';
  const canvasClass = isDark
    ? `bg-[#141414] text-[#F4F4F2] ${isDotGrid ? 'bg-dot-grid-dark' : ''}`
    : `bg-[#F4F4F2] text-[#141414] ${isDotGrid ? 'bg-dot-grid' : ''}`;

  return (
    <div className={`min-h-screen pt-6 sm:pt-10 pb-24 px-4 sm:px-8 ${canvasClass}`}>
      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
        {/* Top Utility Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/?autostart=1"
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-white text-[#141414] border-2 border-[#141414] shadow-[3px_3px_0px_#141414] text-xs font-extrabold hover:bg-[#D4FF33] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Open Studio</span>
            </Link>
            <BrandLogo variant="web" tone={isDark ? 'dark' : 'light'} size="sm" />
          </div>

          <button
            type="button"
            onClick={() => setQrOpen(true)}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-[#B469FF] text-[#141414] border-2 border-[#141414] shadow-[3px_3px_0px_#141414] text-xs font-extrabold whitespace-nowrap shrink-0"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>Share QR</span>
          </button>
        </div>

        {/* Discord-Style Creator Profile Header (with Rich Presence + Sticker Bomb) */}
        <DiscordProfileCard profile={pageState.profile} isEditable={false} />

        {/* Read-only Bento Grid */}
        <main>
          <div className="grid grid-cols-2 md:grid-cols-4 grid-flow-dense auto-rows-[155px] sm:auto-rows-[165px] gap-3 sm:gap-4">
            {pageState.blocks.map((block) => (
              <BentoCard
                key={block.id}
                block={block}
                isEditable={false}
                onTrackClick={handleTrackClick}
              />
            ))}
          </div>
        </main>
      </div>

      {/* Floating Neo-Brutalist One-Click Layout Remix CTA */}
      <button
        type="button"
        onClick={handleRemixLayout}
        className="fixed bottom-5 right-4 sm:right-6 z-40 inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-2xl bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[5px_5px_0px_#141414] hover:bg-[#B469FF] hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-[1px] active:translate-y-[1px] text-xs sm:text-sm font-extrabold transition-all"
      >
        <Sparkles className="w-4 h-4 shrink-0" />
        <span>Remix Zine Ini ✦</span>
      </button>

      <QrShareModal
        isOpen={qrOpen}
        onClose={() => setQrOpen(false)}
        username={cleanUsername}
        isPublished
      />
    </div>
  );
}
