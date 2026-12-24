import React, { useEffect } from 'react';
import { useCatalog } from '../shared/CatalogShared';
import { ScrollTrigger } from '../../utils/gsapAnimations';
import HeroSection from '../../components/home/sections/HeroSection';
import CategoryDiscovery from '../../components/home/sections/CategoryDiscovery';
import CampaignShowcase from '../../components/home/sections/CampaignShowcase';
import TrendingSection from '../../components/home/sections/TrendingSection';
import ShopTheLookSection from '../../components/home/sections/ShopTheLookSection';
import ImmersiveCollections from '../../components/home/sections/ImmersiveCollections';
import BestSellersSection from '../../components/home/sections/BestSellersSection';
import BrandShowcase from '../../components/home/sections/BrandShowcase';
import EditorialAndAppSection from '../../components/home/sections/EditorialAndAppSection';
import './Home.css';

export default function Home() {
  const { products, loading, error } = useCatalog();

  // Refresh ScrollTrigger positions once asynchronous product grids mount
  useEffect(() => {
    if (!loading) {
      const id = window.requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => window.cancelAnimationFrame(id);
    }
    return undefined;
  }, [loading, products.length]);

  return (
    <main className="sx-home">
      <HeroSection products={products} />
      <CategoryDiscovery />
      <CampaignShowcase />
      <TrendingSection products={products} loading={loading} error={error} />
      <ImmersiveCollections />
      <ShopTheLookSection products={products} />
      <BestSellersSection products={products} loading={loading} />
      <BrandShowcase products={products} loading={loading} />
      <EditorialAndAppSection />
    </main>
  );
}
