import React from 'react';
import { home } from '../api/services';
import { useAuth } from '../context/AuthContext';
import ApiStatus from '../components/home/ApiStatus';
import PlatformHero from '../components/home/PlatformHero';
import FeaturedCollections from '../components/home/FeaturedCollections';
import ProductRow from '../components/home/ProductRow';
import DealsSection from '../components/home/DealsSection';
import TrendingShowcase from '../components/home/TrendingShowcase';
import CampaignBanner from '../components/home/CampaignBanner';
import ShopTheLook from '../components/home/ShopTheLook';
import PopularBrands from '../components/home/PopularBrands';

export default function Home() {
  const { isAuthed, ready } = useAuth();
  return (
    <>
      <ApiStatus />
      <PlatformHero />
      <FeaturedCollections />
      <TrendingShowcase />
      <DealsSection />
      <CampaignBanner placement="promo" />
      <ProductRow id="top-selling" title="Top Selling Product" to="/new-arrivals" fetcher={home.bestSellers} limit={5} cols={5} rows={2} />
      <ShopTheLook />
      <ProductRow key={isAuthed ? 'u' : 'g'} id={isAuthed ? 'picks-user' : 'picks-guest'} title="Top Picks for You" sub="Handpicked styles based on what you love" to="/new-arrivals" fetcher={() => home.topPicks(isAuthed)} limit={6} cols={6} enabled={ready} />
      <CampaignBanner placement="seasonal" />
      <PopularBrands />
    </>
  );
}
