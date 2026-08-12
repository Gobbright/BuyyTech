import HeroSection from './sections/HeroSection'
import BrandStorySection from './sections/BrandStorySection'
import CategoryShowcaseSection from './sections/CategoryShowcaseSection'
import FeaturedProductsSection from './sections/FeaturedProductsSection'
import FeaturedLaptopsSection from './sections/FeaturedLaptopsSection'
import CategoryBannerSection from './sections/CategoryBannerSection'
import WhyChooseUsSection from './sections/WhyChooseUsSection'
import PromoBannerSection from './sections/PromoBannerSection'
import TestimonialsSection from './sections/TestimonialsSection'
import FaqSection from './sections/FaqSection'

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f6f9fc] text-slate-950">
      <HeroSection />
      <BrandStorySection />
      <CategoryShowcaseSection />
      <PromoBannerSection />
      <CategoryBannerSection title="Computer Components" products={[]} bannerIndex={0} />
      <FeaturedLaptopsSection />
      <WhyChooseUsSection />
      <FeaturedProductsSection />
      <TestimonialsSection />
      <FaqSection />
    </main>
  )
}
