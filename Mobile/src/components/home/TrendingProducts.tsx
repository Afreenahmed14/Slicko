import { Flame } from 'phosphor-react-native';

import { getTrending } from '../../services/home';
import { openCollection } from '../../utils/nav';
import { ProductRail } from './ProductRail';

export const TrendingProducts = () => (
  <ProductRail title="Trending Products" icon={Flame} fetcher={getTrending} onViewAll={() => openCollection('trending', 'Trending Products')} emptyTitle="Nothing trending yet" studio />
);
