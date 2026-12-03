import StoryIntro from "@/components/intro/StoryIntro";
import AboutSection from "@/components/sections/AboutSection";
import TracksSection from "@/components/sections/TracksSection";
import PrizesSection from "@/components/sections/PrizesSection";
import GalleryDomeSection from "@/components/sections/GalleryDomeSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import PartnersSection from "@/components/sections/PartnersSection";
import SponsorCtaSection from "@/components/sections/SponsorCtaSection";
import FaqSection from "@/components/sections/FaqSection";
import TeamSection from "@/components/sections/TeamSection";
import ClosingCtaSection from "@/components/sections/ClosingCtaSection";

export default function HomePage() {
  return (
    <>
      <StoryIntro />
      <AboutSection />
      <TracksSection />
      <PrizesSection />
      <GalleryDomeSection />
      <TestimonialsSection />
      <PartnersSection />
      <SponsorCtaSection />
      <FaqSection />
      <TeamSection />
      <ClosingCtaSection />
    </>
  );
}
