import { useScrollReveal } from '@/hooks/useScrollReveal';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import ArtistsSection from '@/components/ArtistsSection';
import ReleasesSection from '@/components/ReleasesSection';
import JoinSection from '@/components/JoinSection';
import FooterSection from '@/components/FooterSection';

const Index = () => {
  useScrollReveal();

  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <AboutSection />
        <ArtistsSection />
        <ReleasesSection />
        <JoinSection />
      </main>
      <FooterSection />
    </>
  );
};

export default Index;
