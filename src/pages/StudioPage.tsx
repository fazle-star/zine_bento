import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Moon, Sparkles, Sticker, Sun, X } from 'lucide-react';
import { ScrollStageDemo } from '../components/landing/ScrollStageDemo';
import { LanyardProfileCard } from '../components/landing/LanyardProfileCard';
import { BentoGridEditor } from '../components/editor/BentoGridEditor';
import { FloatingStickerLayer } from '../components/zine/FloatingStickerLayer';
import { BrandLogo } from '../components/common/BrandLogo';
import { ProfileMorphButton } from '../components/common/ProfileMorphButton';
import { useBentoStore } from '../hooks/useBentoStore';

export function StudioPage() {
  const location = useLocation();
  const store = useBentoStore();
  const [headerAnalyticsOpen, setHeaderAnalyticsOpen] = useState(false);
  const [headerPublishOpen, setHeaderPublishOpen] = useState(false);
  const [floatingStickersVisible, setFloatingStickersVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [remixToastVisible, setRemixToastVisible] = useState(false);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToEditor = () => scrollToSection('bento-editor');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const routeState = location.state as { remixToast?: boolean } | null;

    if (params.get('autostart') === '1') {
      const el = document.getElementById('bento-editor');
      if (el) {
        el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
      }
    }

    if (routeState?.remixToast || params.get('remixed') === '1') {
      setRemixToastVisible(true);
    }
  }, [location.search, location.state]);

  useEffect(() => {
    if (!remixToastVisible) return;
    const timer = window.setTimeout(() => setRemixToastVisible(false), 5500);
    return () => window.clearTimeout(timer);
  }, [remixToastVisible]);

  const isDarkTheme = store.pageConfig.themeMode === 'dark';

  return (
    <div className="min-h-screen bg-[#141414] text-[#F4F4F2]">
      <FloatingStickerLayer visible={floatingStickersVisible} />

      {/* 3-Zone Top Navigation Bar */}
      <header className="fixed top-0 inset-x-0 z-40 h-16 bg-[#141414]/92 backdrop-blur-md border-b border-[#F4F4F2]/15">
        <div className="max-w-6xl h-full mx-auto px-4 sm:px-8 flex items-center justify-between gap-4 md:gap-8">
          <a
            href="#showcase"
            aria-label="Zo — ZineBento Studio home"
            className="whitespace-nowrap shrink-0 flex items-center"
          >
            <BrandLogo variant="web" tone="dark" size="sm" />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-bold text-[#F4F4F2]/80"
          >
            <a
              href="#showcase"
              className="hover:text-[#D4FF33] transition-colors whitespace-nowrap shrink-0"
            >
              Showcase
            </a>
            <a
              href="#lanyard-pass"
              className="hover:text-[#D4FF33] transition-colors whitespace-nowrap shrink-0"
            >
              Pass
            </a>
            <ProfileMorphButton to="/profile" label="Profile" variant="nav" />
            <button
              type="button"
              onClick={scrollToEditor}
              className="hover:text-[#D4FF33] transition-colors whitespace-nowrap shrink-0"
            >
              Editor
            </button>
            <button
              type="button"
              onClick={() => {
                scrollToEditor();
                setHeaderAnalyticsOpen(true);
              }}
              className="hover:text-[#D4FF33] transition-colors whitespace-nowrap shrink-0"
            >
              Analytics
            </button>
            <Link
              to={`/@${store.authSession?.username ?? 'demo'}`}
              className="hover:text-[#D4FF33] transition-colors whitespace-nowrap shrink-0"
            >
              Live Demo
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {store.authSession ? (
              <Link
                to={store.authSession.publicUrl}
                className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#D4FF33] text-[#141414] border-2 border-[#141414] text-xs font-extrabold whitespace-nowrap shrink-0 hover:bg-[#e1ff66] transition-colors"
              >
                /@{store.authSession.username}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setHeaderPublishOpen(true);
                }}
                className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#D4FF33] text-[#141414] border-2 border-[#141414] text-xs font-extrabold whitespace-nowrap shrink-0 hover:bg-[#e1ff66] transition-colors"
              >
                <span className="sm:hidden">Publish</span>
                <span className="hidden sm:inline">Claim &amp; Publish</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#1F1F1F] text-[#F4F4F2] border-2 border-[#F4F4F2]/25 hover:border-[#D4FF33] hover:text-[#D4FF33] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Hamburger Slide-Down Drawer (< md only) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-nav-drawer"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="md:hidden fixed top-16 inset-x-0 z-40 bg-[#141414]/98 backdrop-blur-md border-b-2 border-[#D4FF33] shadow-[0_12px_32px_rgba(0,0,0,0.65)] px-4 py-4 space-y-4"
          >
            <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollToSection('showcase');
                }}
                className="px-3.5 py-2.5 rounded-xl bg-[#1F1F1F] border-2 border-[#F4F4F2]/20 text-left text-xs font-extrabold text-[#F4F4F2] hover:border-[#D4FF33]"
              >
                Showcase
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollToSection('lanyard-pass');
                }}
                className="px-3.5 py-2.5 rounded-xl bg-[#1F1F1F] border-2 border-[#F4F4F2]/20 text-left text-xs font-extrabold text-[#F4F4F2] hover:border-[#D4FF33]"
              >
                Pass
              </button>
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3.5 py-2.5 rounded-xl bg-[#B469FF] border-2 border-[#141414] shadow-[2px_2px_0px_#D4FF33] text-left text-xs font-extrabold text-[#141414]"
              >
                Profile
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollToEditor();
                }}
                className="px-3.5 py-2.5 rounded-xl bg-[#1F1F1F] border-2 border-[#F4F4F2]/20 text-left text-xs font-extrabold text-[#F4F4F2] hover:border-[#D4FF33]"
              >
                Editor
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollToEditor();
                  setHeaderAnalyticsOpen(true);
                }}
                className="px-3.5 py-2.5 rounded-xl bg-[#1F1F1F] border-2 border-[#F4F4F2]/20 text-left text-xs font-extrabold text-[#F4F4F2] hover:border-[#D4FF33]"
              >
                Analytics
              </button>
              <Link
                to={`/@${store.authSession?.username ?? 'demo'}`}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3.5 py-2.5 rounded-xl bg-[#1F1F1F] border-2 border-[#F4F4F2]/20 text-left text-xs font-extrabold text-[#D4FF33] hover:border-[#D4FF33]"
              >
                Live Demo
              </Link>
            </nav>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#F4F4F2]/15">
              <button
                type="button"
                onClick={() => setFloatingStickersVisible((prev) => !prev)}
                aria-pressed={floatingStickersVisible}
                className={`inline-flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border-2 text-xs font-extrabold ${
                  floatingStickersVisible
                    ? 'bg-[#D4FF33] text-[#141414] border-[#141414]'
                    : 'bg-[#1F1F1F] text-[#F4F4F2]/80 border-[#F4F4F2]/20'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Sticker className="w-3.5 h-3.5" />
                  <span>Stickers</span>
                </span>
                <span>{floatingStickersVisible ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => store.setThemeMode(isDarkTheme ? 'light' : 'dark')}
                className="inline-flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#1F1F1F] text-[#F4F4F2] border-2 border-[#F4F4F2]/20 text-xs font-extrabold"
              >
                <span className="inline-flex items-center gap-1.5">
                  {isDarkTheme ? (
                    <Moon className="w-3.5 h-3.5 text-[#B469FF]" />
                  ) : (
                    <Sun className="w-3.5 h-3.5 text-[#D4FF33]" />
                  )}
                  <span>{isDarkTheme ? 'Obsidian' : 'Concrete'}</span>
                </span>
                <span className="text-[10px] text-[#D4FF33]">Switch</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Remix Feedback Toast */}
      <AnimatePresence>
        {remixToastVisible && (
          <motion.div
            key="remix-toast"
            role="status"
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="fixed bottom-5 right-4 left-4 sm:left-auto sm:right-6 z-50 max-w-md rounded-2xl bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[5px_5px_0px_#141414] px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="text-xs sm:text-sm font-extrabold">
                Layout berhasil di-remix ke Sandbox kamu!
              </span>
            </div>
            <button
              type="button"
              onClick={() => setRemixToastVisible(false)}
              aria-label="Dismiss notification"
              className="p-1 rounded-lg hover:bg-[#141414]/10 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        <ScrollStageDemo onJumpToEditor={scrollToEditor} />

        <LanyardProfileCard profile={store.pageConfig.profile} />

        <BentoGridEditor
          pageConfig={store.pageConfig}
          authSession={store.authSession}
          isSyncing={store.isSyncing}
          syncNotice={store.syncNotice}
          onSetThemeMode={store.setThemeMode}
          onSetBgPattern={store.setBgPattern}
          onUpdateProfile={store.updateProfile}
          onAddBlock={store.addBlock}
          onUpdateBlock={store.updateBlock}
          onResizeBlock={store.resizeBlock}
          onCycleColor={store.cycleColor}
          onSetSticker={store.setSticker}
          onCycleBlockFont={store.cycleBlockFont}
          onDeleteBlock={store.deleteBlock}
          onReorderBlocks={store.reorderBlocks}
          onResetDemo={store.resetDemoDraft}
          floatingStickersVisible={floatingStickersVisible}
          onToggleFloatingStickers={() => setFloatingStickersVisible((prev) => !prev)}
          onClaimAndPublish={store.claimAndPublish}
          onLoginAndLoad={store.loginAndLoad}
          onSyncPublished={store.syncPublishedPage}
          onLogout={store.logout}
          externalAnalyticsOpen={headerAnalyticsOpen}
          onExternalAnalyticsClose={() => setHeaderAnalyticsOpen(false)}
          externalPublishOpen={headerPublishOpen}
          onExternalPublishClose={() => setHeaderPublishOpen(false)}
        />
      </main>

      <footer className="border-t border-[#F4F4F2]/15 bg-[#141414] text-[#F4F4F2]/70 py-8 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-bold">
          <span>ZineBento · Tactile Neo-Brutalist Link-in-Bio Studio</span>
          <div className="flex items-center gap-5">
            <a href="#showcase" className="hover:text-[#D4FF33]">
              Showcase
            </a>
            <a href="#bento-editor" className="hover:text-[#D4FF33]">
              Editor
            </a>
            <Link to="/@demo" className="hover:text-[#D4FF33]">
              Example Profile
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
