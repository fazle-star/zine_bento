import React, { useState } from 'react';
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import {
  BarChart3,
  Check,
  ExternalLink,
  Grid,
  LogOut,
  Monitor,
  Moon,
  Pencil,
  QrCode,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Sun,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type {
  AuthSession,
  BentoBlock,
  BgPattern,
  BlockSize,
  BlockType,
  PageConfig,
  ProfileHeader,
  StickerType,
  ThemeMode,
} from '../../types/bento';
import { BentoCard } from './BentoCard';
import { AddBlockBar } from './AddBlockBar';
import { BlockEditModal } from './BlockEditModal';
import { ProfileEditModal } from './ProfileEditModal';
import { DonutAnalytics } from '../zine/DonutAnalytics';
import { QrShareModal } from './QrShareModal';
import { ClaimPublishModal } from './ClaimPublishModal';

interface BentoGridEditorProps {
  pageConfig: PageConfig;
  authSession: AuthSession | null;
  isSyncing: boolean;
  syncNotice: string | null;
  onSetThemeMode: (mode: ThemeMode) => void;
  onSetBgPattern: (pattern: BgPattern) => void;
  onUpdateProfile: (patch: Partial<ProfileHeader>) => void;
  onAddBlock: (type: BlockType) => BentoBlock;
  onUpdateBlock: (id: string, patch: Partial<BentoBlock>) => void;
  onResizeBlock: (id: string, size: BlockSize) => void;
  onCycleColor: (id: string) => void;
  onSetSticker: (id: string, sticker: StickerType) => void;
  onCycleBlockFont: (id: string) => void;
  onDeleteBlock: (id: string) => void;
  onReorderBlocks: (activeId: string, overId: string) => void;
  onResetDemo: () => void;
  floatingStickersVisible: boolean;
  onToggleFloatingStickers: () => void;
  onClaimAndPublish: (input: {
    username: string;
    email: string;
    password: string;
  }) => Promise<AuthSession>;
  onLoginAndLoad: (input: {
    identifier: string;
    password: string;
    overwriteWithDraft?: boolean;
  }) => Promise<AuthSession>;
  onSyncPublished: () => Promise<boolean>;
  onLogout: () => void;
  externalAnalyticsOpen?: boolean;
  onExternalAnalyticsClose?: () => void;
  externalPublishOpen?: boolean;
  onExternalPublishClose?: () => void;
}

export function BentoGridEditor({
  pageConfig,
  authSession,
  isSyncing,
  syncNotice,
  onSetThemeMode,
  onSetBgPattern,
  onUpdateProfile,
  onAddBlock,
  onUpdateBlock,
  onResizeBlock,
  onCycleColor,
  onSetSticker,
  onCycleBlockFont,
  onDeleteBlock,
  onReorderBlocks,
  onResetDemo,
  floatingStickersVisible,
  onToggleFloatingStickers,
  onClaimAndPublish,
  onLoginAndLoad,
  onSyncPublished,
  onLogout,
  externalAnalyticsOpen = false,
  onExternalAnalyticsClose,
  externalPublishOpen = false,
  onExternalPublishClose,
}: BentoGridEditorProps) {
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const [editingBlock, setEditingBlock] = useState<BentoBlock | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [claimOpen, setClaimOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      onReorderBlocks(String(active.id), String(over.id));
    }
  };

  const handleAddAndEdit = (type: BlockType) => {
    onAddBlock(type);
  };

  const isDark = pageConfig.themeMode === 'dark';
  const isDotGrid = pageConfig.bgPattern === 'dot_grid';
  const isMobileFrame = viewportMode === 'mobile';

  const canvasBgClass = isDark
    ? `bg-[#141414] text-[#F4F4F2] ${isDotGrid ? 'bg-dot-grid-dark' : ''}`
    : `bg-[#F4F4F2] text-[#141414] ${isDotGrid ? 'bg-dot-grid' : ''}`;

  const effectiveHandle = authSession?.username ?? pageConfig.profile.handle;

  return (
    <section
      id="bento-editor"
      aria-label="Zine-Bento Studio Editor"
      className={`relative min-h-screen scroll-mt-16 pt-24 pb-16 px-4 sm:px-8 transition-colors duration-300 ${canvasBgClass}`}
    >
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Editor Workspace Toolbar */}
        <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-3 p-3.5 rounded-[24px] bg-white text-[#141414] border-2 border-[#141414] shadow-[4px_4px_0px_#141414]">
          <div className="flex flex-wrap items-center gap-2">
            {/* Theme Mode Switch */}
            <div
              role="group"
              aria-label="Canvas theme"
              className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F4F2] border border-[#141414]/20"
            >
              <button
                type="button"
                onClick={() => onSetThemeMode('dark')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 ${
                  isDark
                    ? 'bg-[#141414] text-[#D4FF33]'
                    : 'text-[#141414]/75 hover:text-[#141414]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Obsidian Dark</span>
              </button>
              <button
                type="button"
                onClick={() => onSetThemeMode('light')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 ${
                  !isDark
                    ? 'bg-[#D4FF33] text-[#141414] border border-[#141414]'
                    : 'text-[#141414]/75 hover:text-[#141414]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Concrete Light</span>
              </button>
            </div>

            {/* Dot Grid Toggle */}
            <button
              type="button"
              onClick={() => onSetBgPattern(isDotGrid ? 'solid' : 'dot_grid')}
              aria-pressed={isDotGrid}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border-2 border-[#141414] transition-colors whitespace-nowrap shrink-0 ${
                isDotGrid ? 'bg-[#B469FF] text-[#141414]' : 'bg-[#F4F4F2] text-[#141414]'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Dot Grid</span>
            </button>

            {/* Floating Stickers Toggle */}
            <button
              type="button"
              onClick={onToggleFloatingStickers}
              aria-pressed={floatingStickersVisible}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border-2 border-[#141414] transition-colors whitespace-nowrap shrink-0 ${
                floatingStickersVisible
                  ? 'bg-[#D4FF33] text-[#141414]'
                  : 'bg-[#F4F4F2] text-[#141414]/75'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Stickers: {floatingStickersVisible ? 'ON' : 'OFF'}</span>
            </button>

            {/* Desktop vs Mobile Frame Toggle */}
            <div
              role="group"
              aria-label="Preview viewport"
              className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F4F2] border border-[#141414]/20"
            >
              <button
                type="button"
                onClick={() => setViewportMode('desktop')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 ${
                  !isMobileFrame ? 'bg-[#141414] text-[#F4F4F2]' : 'text-[#141414]/75'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setViewportMode('mobile')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 ${
                  isMobileFrame ? 'bg-[#141414] text-[#D4FF33]' : 'text-[#141414]/75'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile Frame</span>
              </button>
            </div>
          </div>

          {/* Right Workspace Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAnalyticsOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F4F4F2] text-[#141414] border-2 border-[#141414] text-xs font-extrabold hover:bg-[#5CA4F5]/30 transition-colors whitespace-nowrap shrink-0"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Analytics</span>
            </button>

            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F4F4F2] text-[#141414] border-2 border-[#141414] text-xs font-extrabold hover:bg-[#B469FF]/30 transition-colors whitespace-nowrap shrink-0"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>QR Share</span>
            </button>

            <button
              type="button"
              onClick={onResetDemo}
              title="Reset sandbox blocks to starter layout"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white text-[#141414] border-2 border-[#141414] text-xs font-bold hover:bg-[#141414]/5 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            {authSession ? (
              <>
                <button
                  type="button"
                  onClick={() => void onSyncPublished()}
                  disabled={isSyncing}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[3px_3px_0px_#141414] text-xs font-extrabold whitespace-nowrap shrink-0"
                >
                  {syncNotice === 'Published' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isSyncing
                      ? 'Saving...'
                      : syncNotice || 'Publish Updates'}
                  </span>
                </button>

                <Link
                  to={authSession.publicUrl}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#B469FF] text-[#141414] border-2 border-[#141414] text-xs font-extrabold whitespace-nowrap shrink-0"
                >
                  <span>/@{authSession.username}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="p-2 rounded-xl bg-white border-2 border-[#141414] hover:bg-[#F45B9A]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setClaimOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[3px_3px_0px_#141414] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-transform text-xs font-extrabold whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Claim Username &amp; Publish</span>
              </button>
            )}
          </div>
        </div>

        {/* Add Block Quick Bar */}
        <AddBlockBar onAdd={handleAddAndEdit} />

        {/* Canvas Frame (Desktop 4-Col OR Mobile Phone Mockup) */}
        <div
          data-testid="bento-canvas-frame"
          className={
            isMobileFrame
              ? 'mx-auto w-full max-w-[400px] rounded-[40px] border-4 border-[#141414] p-4 shadow-[8px_8px_0px_#B469FF] bg-inherit'
              : 'w-full'
          }
        >
          {isMobileFrame && (
            <div className="w-24 h-1.5 rounded-full bg-current/25 mx-auto mb-5" aria-hidden="true" />
          )}

          {/* Profile Header Card */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-[24px] border-2 border-[#141414] bg-white text-[#141414] shadow-[4px_4px_0px_#141414]">
            <div className="flex items-center gap-4 min-w-0">
              <img
                src={pageConfig.profile.avatarUrl}
                alt={pageConfig.profile.displayName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-2xl object-cover border-2 border-[#141414] shrink-0"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#141414]/70">
                  <span>@{effectiveHandle}</span>
                  <span aria-hidden="true">·</span>
                  <span>{authSession ? 'Published Corner' : 'Local Draft Auto-Saved'}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight truncate">
                  {pageConfig.profile.displayName}
                </h2>
                <p className="text-sm text-[#141414]/80 line-clamp-2">
                  {pageConfig.profile.bio}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F4F4F2] text-[#141414] border-2 border-[#141414] text-xs font-extrabold hover:bg-[#D4FF33] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
          </div>

          {/* Sortable Bento Grid */}
          {pageConfig.blocks.length === 0 ? (
            <div className="p-12 rounded-[24px] border-2 border-dashed border-current/35 text-center">
              <p className="text-base font-extrabold mb-2">Your corner is empty</p>
              <p className="text-sm opacity-75">
                Use the Add Block bar above to drop in links, media cards, or notes.
              </p>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={pageConfig.blocks.map((b) => b.id)}
                strategy={rectSortingStrategy}
              >
                <div
                  data-testid="bento-grid"
                  className={
                    isMobileFrame
                      ? 'grid grid-cols-2 grid-flow-dense auto-rows-[155px] gap-3'
                      : 'grid grid-cols-2 md:grid-cols-4 grid-flow-dense auto-rows-[165px] gap-4'
                  }
                >
                  {pageConfig.blocks.map((block) => (
                    <BentoCard
                      key={block.id}
                      block={block}
                      isEditable
                      isMobilePreview={isMobileFrame}
                      onResize={onResizeBlock}
                      onCycleColor={onCycleColor}
                      onCycleSticker={onSetSticker}
                      onCycleFont={onCycleBlockFont}
                      onEdit={setEditingBlock}
                      onDelete={onDeleteBlock}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      </div>

      {/* Modals */}
      <BlockEditModal
        block={editingBlock}
        onClose={() => setEditingBlock(null)}
        onSave={onUpdateBlock}
      />

      <ProfileEditModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        profile={pageConfig.profile}
        onSave={onUpdateProfile}
      />

      <DonutAnalytics
        isOpen={analyticsOpen || externalAnalyticsOpen}
        onClose={() => {
          setAnalyticsOpen(false);
          onExternalAnalyticsClose?.();
        }}
        authSession={authSession}
        blocks={pageConfig.blocks}
      />

      <QrShareModal
        isOpen={qrOpen}
        onClose={() => setQrOpen(false)}
        username={effectiveHandle}
        isPublished={Boolean(authSession)}
      />

      <ClaimPublishModal
        isOpen={claimOpen || externalPublishOpen}
        onClose={() => {
          setClaimOpen(false);
          onExternalPublishClose?.();
        }}
        defaultHandle={pageConfig.profile.handle}
        onClaim={onClaimAndPublish}
        onLogin={onLoginAndLoad}
      />
    </section>
  );
}
