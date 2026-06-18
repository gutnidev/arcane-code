import { ArcanaHeroSection } from './arcana-hero-section';
import { ArcanaLandingSupportSections } from './arcana-landing-support-sections';

export function ArcanaLandingShell() {
  return (
    <main className="arcana-page-surface min-h-svh overflow-x-hidden bg-background text-foreground">
      <ArcanaHeroSection />

      <ArcanaLandingSupportSections />
    </main>
  );
}
