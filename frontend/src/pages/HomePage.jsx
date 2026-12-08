import BestSellers from '../components/home/BestSellers.jsx';
import CategoryTiles from '../components/home/CategoryTiles.jsx';
import DealOfTheWeek from '../components/home/DealOfTheWeek.jsx';
import HeroBanner from '../components/home/HeroBanner.jsx';
import ProductRow from '../components/home/ProductRow.jsx';
import PromoCards from '../components/home/PromoCards.jsx';
import Testimonials from '../components/home/Testimonials.jsx';
import WhyChoose from '../components/home/WhyChoose.jsx';
import { ROWS } from '../data/home.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

// Same sections, in the same order, as the old site's home page.
export default function HomePage() {
  usePageTitle(null);
  return (
    <>
      <HeroBanner />
      <CategoryTiles />
      <ProductRow {...ROWS.rudraksha} />
      <PromoCards />
      <ProductRow {...ROWS.gems} />
      <DealOfTheWeek />
      <ProductRow {...ROWS.spiritual} />
      <BestSellers />
      <ProductRow {...ROWS.moreGems} />
      <WhyChoose />
      <Testimonials />
    </>
  );
}
