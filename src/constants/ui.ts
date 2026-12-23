import { Dimensions, Platform } from 'react-native';

const getWindow = () => Dimensions.get('window');
const maxContentWidth = 800;

const scale = (size: number) => {
  const { width, height } = getWindow();
  const aspectRatio = Math.min(width, height) / Math.max(width, height);
  const factor = Math.min(1.15, Math.max(0.9, aspectRatio / (9 / 16)));
  return Math.round(size * factor);
};

export const RESPONSIVE = {
  wp: (percentage: number) =>
    (Math.min(getWindow().width, maxContentWidth) * percentage) / 100,
  hp: (percentage: number) => (getWindow().height * percentage) / 100,
  scale,
  get isTablet() {
    return getWindow().width >= 768;
  },
  get isLandscape() {
    const { width, height } = getWindow();
    return width > height;
  },
};

export const SPACING = {
  get xs() { return RESPONSIVE.wp(1); },
  get sm() { return RESPONSIVE.wp(2); },
  get md() { return RESPONSIVE.wp(3); },
  get lg() { return RESPONSIVE.wp(4); },
  get xl() { return RESPONSIVE.wp(5); },
  get xxl() { return RESPONSIVE.wp(6); },
  get xxxl() { return RESPONSIVE.wp(7); },
};

export const FONT_SIZES = {
  get xs() { return scale(12); },
  get sm() { return scale(14); },
  get md() { return scale(16); },
  get lg() { return scale(18); },
  get xl() { return scale(20); },
  get xxl() { return scale(24); },
};

const systemFont = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
});

export const FONT_FAMILY = {
  regular: systemFont,
  medium: systemFont,
  semiBold: systemFont,
  bold: systemFont,
};

export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
};
