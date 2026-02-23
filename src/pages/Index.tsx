import { useScrollReveal } from '@/hooks/useScrollReveal';
import CustomCursor from '@/components/CustomCursor';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import SectionDivider from '@/components/SectionDivider';
import AboutSection from '@/components/AboutSection';
import ArtistsSection from '@/components/ArtistsSection';
import ReleasesSection from '@/components/ReleasesSection';
import JoinSection from '@/components/JoinSection';
import FooterSection from '@/components/FooterSection';

const Index = () => {
  useScrollReveal();

  return (
    <>
      <CustomCursor />
      <Navbar />
      <main>
        <HeroSection />
        <SectionDivider direction="right" />
        <AboutSection />
        <SectionDivider direction="left" />
        <ArtistsSection />
        <SectionDivider direction="right" />
        <ReleasesSection />
        <SectionDivider direction="left" />
        <JoinSection />
        <SectionDivider direction="right" />
      </main>
      <FooterSection />
    </>
  );
};

export default Index;
