import { useScrollReveal } from '@/hooks/useScrollReveal';
import CustomCursor from '@/components/CustomCursor';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import SectionDivider from '@/components/SectionDivider';
import AboutSection from '@/components/AboutSection';
import ReleasesSection from '@/components/ReleasesSection';
import JoinSection from '@/components/JoinSection';
import NewsletterSection from '@/components/NewsletterSection';
import FooterSection from '@/components/FooterSection';
import SEO from '@/components/SEO';

const Index = () => {
  useScrollReveal();

  return (
    <>
      <SEO path="/" />
      <CustomCursor />
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <HeroSection />
        <SectionDivider direction="right" />
        <AboutSection />
        <SectionDivider direction="left" />
        <ReleasesSection />
        <SectionDivider direction="left" />
        <JoinSection />
        <NewsletterSection />
        <SectionDivider direction="right" />
      </main>
      <FooterSection />
    </>
  );
};

export default Index;
