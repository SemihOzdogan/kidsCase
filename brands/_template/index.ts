import type { BrandPackage } from '../../src/shared/brand/types';
import { assets } from './assets';
import config from './brand.json';
import theme from './theme.json';

const brand: BrandPackage = {
  ...config,
  theme,
  assets,
};

export default brand;
