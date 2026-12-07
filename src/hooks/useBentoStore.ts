import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { arrayMove } from '@dnd-kit/sortable';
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
} from '../types/bento';
import {
  createDefaultBlock,
  cycleBlockColor,
  cycleTitleFont,
  DEFAULT_PAGE_CONFIG,
  normalizeProfile,
  sanitizeExternalUrl,
  sanitizeImageSource,
} from '../utils/bentoLogic';

const STORAGE_KEY = 'zine_bento_draft_v1';

function loadDraftFromStorage(): PageConfig {
  if (typeof window === 'undefined') return DEFAULT_PAGE_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PAGE_CONFIG;
    const parsed = JSON.parse(raw) as Partial<PageConfig>;
    if (!parsed || !Array.isArray(parsed.blocks) || parsed.blocks.length === 0) {
      return DEFAULT_PAGE_CONFIG;
    }
    return {
      themeMode: parsed.themeMode === 'light' ? 'light' : 'dark',
      bgPattern: parsed.bgPattern === 'dot_grid' ? 'dot_grid' : 'solid',
      profile: normalizeProfile(parsed.profile, DEFAULT_PAGE_CONFIG.profile.handle),
      blocks: parsed.blocks,
    };
  } catch {
    return DEFAULT_PAGE_CONFIG;
  }
}

function useBentoStoreInternal() {
  const [pageConfig, setPageConfig] = useState<PageConfig>(() => loadDraftFromStorage());
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pageConfig));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [pageConfig]);

  const setThemeMode = useCallback((themeMode: ThemeMode) => {
    setPageConfig((prev) => ({ ...prev, themeMode }));
  }, []);

  const setBgPattern = useCallback((bgPattern: BgPattern) => {
    setPageConfig((prev) => ({ ...prev, bgPattern }));
  }, []);

  const updateProfile = useCallback((patch: Partial<ProfileHeader>) => {
    setPageConfig((prev) => {
      const merged: Partial<ProfileHeader> = {
        ...prev.profile,
        ...patch,
        avatarUrl:
          patch.avatarUrl !== undefined
            ? sanitizeImageSource(patch.avatarUrl) ?? prev.profile.avatarUrl
            : prev.profile.avatarUrl,
        bannerUrl:
          patch.bannerUrl !== undefined
            ? sanitizeImageSource(patch.bannerUrl) ?? prev.profile.bannerUrl
            : prev.profile.bannerUrl,
      };
      return {
        ...prev,
        profile: normalizeProfile(merged, prev.profile.handle),
      };
    });
  }, []);

  const addBlock = useCallback((type: BlockType) => {
    const uniqueId = `blk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const newBlock = createDefaultBlock(type, uniqueId);
    setPageConfig((prev) => ({
      ...prev,
      blocks: [...prev.blocks, newBlock],
    }));
    return newBlock;
  }, []);

  const updateBlock = useCallback((id: string, patch: Partial<BentoBlock>) => {
    setPageConfig((prev) => ({
      ...prev,
      blocks: prev.blocks.map((blk) =>
        blk.id === id
          ? {
              ...blk,
              ...patch,
              url: patch.url !== undefined ? sanitizeExternalUrl(patch.url) : blk.url,
              imageUrl:
                patch.imageUrl !== undefined
                  ? sanitizeExternalUrl(patch.imageUrl)
                  : blk.imageUrl,
            }
          : blk
      ),
    }));
  }, []);

  const resizeBlock = useCallback((id: string, size: BlockSize) => {
    setPageConfig((prev) => ({
      ...prev,
      blocks: prev.blocks.map((blk) => (blk.id === id ? { ...blk, size } : blk)),
    }));
  }, []);

  const cycleColor = useCallback((id: string) => {
    setPageConfig((prev) => ({
      ...prev,
      blocks: prev.blocks.map((blk) =>
        blk.id === id ? { ...blk, color: cycleBlockColor(blk.color) } : blk
      ),
    }));
  }, []);

  const setSticker = useCallback((id: string, sticker: StickerType) => {
    setPageConfig((prev) => ({
      ...prev,
      blocks: prev.blocks.map((blk) => (blk.id === id ? { ...blk, sticker } : blk)),
    }));
  }, []);

  const cycleBlockFont = useCallback((id: string) => {
    setPageConfig((prev) => ({
      ...prev,
      blocks: prev.blocks.map((blk) =>
        blk.id === id ? { ...blk, titleFont: cycleTitleFont(blk.titleFont) } : blk
      ),
    }));
  }, []);

  const deleteBlock = useCallback((id: string) => {
    setPageConfig((prev) => ({
      ...prev,
      blocks: prev.blocks.filter((blk) => blk.id !== id),
    }));
  }, []);

  const reorderBlocks = useCallback((activeId: string, overId: string) => {
    if (activeId === overId) return;
    setPageConfig((prev) => {
      const oldIndex = prev.blocks.findIndex((b) => b.id === activeId);
      const newIndex = prev.blocks.findIndex((b) => b.id === overId);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return {
        ...prev,
        blocks: arrayMove(prev.blocks, oldIndex, newIndex),
      };
    });
  }, []);

  const resetDemoDraft = useCallback(() => {
    setPageConfig(DEFAULT_PAGE_CONFIG);
  }, []);

  const applyRemixedConfig = useCallback((remixed: PageConfig) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(remixed));
    } catch {
      // Ignore storage quota errors
    }
    setPageConfig(remixed);
  }, []);

  const claimAndPublish = useCallback(
    async (input: { username: string; email: string; password: string }) => {
      const response = await fetch('/api/auth/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: input.username,
          email: input.email,
          password: input.password,
          pageState: pageConfig,
        }),
      });
      const data = (await response.json()) as {
        token?: string;
        username?: string;
        email?: string;
        publicUrl?: string;
        pageState?: PageConfig;
        error?: string;
      };
      if (!response.ok || !data.token || !data.username) {
        throw new Error(data.error || 'Could not claim username.');
      }

      const session: AuthSession = {
        token: data.token,
        username: data.username,
        email: data.email ?? input.email,
        publicUrl: data.publicUrl ?? `/@${data.username}`,
      };
      setAuthSession(session);
      if (data.pageState) {
        setPageConfig(data.pageState);
      }
      return session;
    },
    [pageConfig]
  );

  const loginAndLoad = useCallback(
    async (input: { identifier: string; password: string; overwriteWithDraft?: boolean }) => {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: input.identifier,
          password: input.password,
        }),
      });
      const data = (await response.json()) as {
        token?: string;
        username?: string;
        email?: string;
        publicUrl?: string;
        pageState?: PageConfig;
        error?: string;
      };
      if (!response.ok || !data.token || !data.username) {
        throw new Error(data.error || 'Login failed.');
      }

      const session: AuthSession = {
        token: data.token,
        username: data.username,
        email: data.email ?? '',
        publicUrl: data.publicUrl ?? `/@${data.username}`,
      };
      setAuthSession(session);

      if (input.overwriteWithDraft) {
        await fetch('/api/pages/me', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.token}`,
          },
          body: JSON.stringify({
            ...pageConfig,
            profile: { ...pageConfig.profile, handle: session.username },
          }),
        });
      } else if (data.pageState) {
        setPageConfig(data.pageState);
      }

      return session;
    },
    [pageConfig]
  );

  const syncPublishedPage = useCallback(async () => {
    if (!authSession) return false;
    setIsSyncing(true);
    setSyncNotice(null);
    try {
      const response = await fetch('/api/pages/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authSession.token}`,
        },
        body: JSON.stringify(pageConfig),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'Failed to publish updates.');
      }
      setSyncNotice('Published');
      setTimeout(() => setSyncNotice(null), 2600);
      return true;
    } catch (err) {
      setSyncNotice(err instanceof Error ? err.message : 'Sync failed');
      return false;
    } finally {
      setIsSyncing(false);
    }
  }, [authSession, pageConfig]);

  const logout = useCallback(() => {
    setAuthSession(null);
    setSyncNotice(null);
  }, []);

  return {
    pageConfig,
    authSession,
    isSyncing,
    syncNotice,
    setThemeMode,
    setBgPattern,
    updateProfile,
    addBlock,
    updateBlock,
    resizeBlock,
    cycleColor,
    setSticker,
    cycleBlockFont,
    deleteBlock,
    reorderBlocks,
    resetDemoDraft,
    applyRemixedConfig,
    claimAndPublish,
    loginAndLoad,
    syncPublishedPage,
    logout,
  };
}

type BentoStoreValue = ReturnType<typeof useBentoStoreInternal>;

const BentoStoreContext = createContext<BentoStoreValue | null>(null);

export function BentoStoreProvider({ children }: { children: ReactNode }) {
  const value = useBentoStoreInternal();
  return React.createElement(BentoStoreContext.Provider, { value }, children);
}

export function useBentoStore(): BentoStoreValue {
  const ctx = useContext(BentoStoreContext);
  if (!ctx) {
    throw new Error('useBentoStore must be used inside BentoStoreProvider');
  }
  return ctx;
}
