import FallingLeaves from "@/components/FallingLeaves";
import HeroCarousel from '@/sections/HeroCarousel';
import FeatureStrip from '@/sections/FeatureStrip';
import NewCollection from '@/sections/NewCollection';
import ShopByCategory from '@/sections/ShopByCategory';
import WhySela from '@/sections/WhySela';
import Lookbook from '@/sections/Lookbook';
import VideoSection from '@/sections/VideoSection';
import Testimonials from '@/sections/Testimonials';
import Newsletter from '@/sections/Newsletter';

export default function Home() {
  return (
    <main>
      <FallingLeaves />
      <HeroCarousel />
      <FeatureStrip />
      <NewCollection />
      <ShopByCategory />
      <WhySela />
      <Lookbook />
      <VideoSection />
      <Testimonials />
      <Newsletter />
    </main>
  );
}