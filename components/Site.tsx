'use client';

import type { CSSProperties } from 'react';
import { StageProvider, useStage } from './stage/StageContext';
import { Nav } from './Nav';
import { Loader } from './Loader';
import { MenuOverlay } from './MenuOverlay';
import { Moon } from './Moon';
import { Grain } from './Grain';
import { DuoFilters } from './DuoFilters';
import { HowlScene } from './scenes/HowlScene';
import { TacosScene } from './scenes/TacosScene';
import { SeisiunScene } from './scenes/SeisiunScene';
import { AlsoTrueScene } from './scenes/AlsoTrueScene';
import { BookScene } from './scenes/BookScene';
import { FindUsScene } from './scenes/FindUsScene';
import { PALETTES } from '@/lib/palettes';

function SiteBody() {
  const { stageRootRef, menuOpen, staticMode } = useStage();
  return (
    <div
      ref={stageRootRef}
      className={`stage-root ${staticMode ? 'static-mode' : ''}`}
      style={{ '--bg': PALETTES[0].bg, '--fg': PALETTES[0].fg } as CSSProperties}
    >
      <Nav />
      <main className="scenes" inert={menuOpen || undefined}>
        <HowlScene />
        <TacosScene />
        <SeisiunScene />
        <AlsoTrueScene />
        <BookScene />
        <FindUsScene />
      </main>
      <Moon />
      <MenuOverlay />
      <Loader />
      <Grain />
      <DuoFilters />
    </div>
  );
}

export default function Site() {
  return (
    <StageProvider>
      <SiteBody />
    </StageProvider>
  );
}
