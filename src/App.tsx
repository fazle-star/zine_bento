import React from 'react';
import { AnimatePresence } from 'motion/react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { StudioPage } from './pages/StudioPage';
import { ProfileEditorPage } from './pages/ProfileEditorPage';
import { PublicProfilePage } from './pages/PublicProfilePage';
import { BentoStoreProvider } from './hooks/useBentoStore';
import { WaterFillPreloader } from './components/common/WaterFillPreloader';
import { PageTransition } from './components/common/PageTransition';

function AnimatedRoutes() {
  const location = useLocation();
  const routeState = location.state as { fromMorphPortal?: boolean } | null;
  const skipCurtain = Boolean(routeState?.fromMorphPortal);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageTransition skipCurtain={skipCurtain}>
              <StudioPage />
            </PageTransition>
          }
        />
        <Route
          path="/profile"
          element={
            <PageTransition skipCurtain={skipCurtain}>
              <ProfileEditorPage />
            </PageTransition>
          }
        />
        <Route
          path="/p/:username"
          element={
            <PageTransition>
              <PublicProfilePage />
            </PageTransition>
          }
        />
        <Route
          path="/:handle"
          element={
            <PageTransition>
              <PublicProfilePage />
            </PageTransition>
          }
        />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BentoStoreProvider>
      <WaterFillPreloader />
      <BrowserRouter>
        <AnimatedRoutes />
      </BrowserRouter>
    </BentoStoreProvider>
  );
}
