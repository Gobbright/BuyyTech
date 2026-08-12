import HeroSection from './sections/HeroSection'
import BrandStorySection from './sections/BrandStorySection'
import CategoryShowcaseSection from './sections/CategoryShowcaseSection'
import FeaturedProductsSection from './sections/FeaturedProductsSection'
import FeaturedLaptopsSection from './sections/FeaturedLaptopsSection'
import CategoryBannerSection from './sections/CategoryBannerSection'
import WhyChooseUsSection from './sections/WhyChooseUsSection'
import PromoBannerSection from './sections/PromoBannerSection'
import FaqSection from './sections/FaqSection'

export default function Home() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#f4fbff_0%,#eef8ff_32%,#f8fcff_68%,#ffffff_100%)] text-slate-950">
      <HeroSection />
      <BrandStorySection />
      <CategoryShowcaseSection />
      <PromoBannerSection />
      <CategoryBannerSection title="Computer Components" products={[]} bannerIndex={0} />
      <FeaturedLaptopsSection />
      <WhyChooseUsSection />
      <FeaturedProductsSection />
      <FaqSection />
    </main>
  )
}
