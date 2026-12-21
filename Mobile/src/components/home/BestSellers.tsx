import { Crown } from 'phosphor-react-native';

import { getBestSellers } from '../../services/home';
import { openCollection } from '../../utils/nav';
import { ProductRail } from './ProductRail';

export const BestSellers = () => (
  <ProductRail title="Best Sellers" icon={Crown} fetcher={getBestSellers} onViewAll={() => openCollection('best-sellers', 'Best Sellers')} emptyTitle="No best sellers yet" studio />
);
