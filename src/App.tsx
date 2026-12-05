import { useCallback, useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HackerSkillsSection } from './components/HackerSkillsSection';
import { BlackCardsSection } from './components/BlackCardsSection';
import { SocialHubSection } from './components/SocialHubSection';

export default function App() {
  const skipIntro = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    return params.get('autostart') === '1' || Boolean(reduced);
  }, []);

  const [chromeReady, setChromeReady] = useState(skipIntro);

  const handleChromeReady = useCallback((ready: boolean) => {
    setChromeReady(ready);
  }, []);

  return (
    <div className="min-h-screen bg-[#050507] text-[#F4F4F6]">
      <Navbar visible={chromeReady} />
      <main>
        <HeroSection
          skipIntro={skipIntro}
          onChromeReady={handleChromeReady}
        />
        <HackerSkillsSection />
        <BlackCardsSection />
      </main>
      <SocialHubSection />
    </div>
  );
}
