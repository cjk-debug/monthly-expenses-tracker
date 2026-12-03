import {
  BookOpen,
  Briefcase,
  Building2,
  Car,
  Clapperboard,
  Coffee,
  Compass,
  Dumbbell,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  MoreHorizontal,
  Music,
  Plane,
  Shield,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  UtensilsCrossed,
  Wrench,
  Zap,
} from 'lucide-react';
import type { CategoryDefinition, CategoryIconKey, TransactionCategory } from '../types/finance';

interface CategoryIconProps {
  category: TransactionCategory;
  categories?: CategoryDefinition[];
  iconKey?: CategoryIconKey;
  color?: string;
  size?: number;
  className?: string;
}

export function renderIconByKey(
  key: CategoryIconKey,
  size: number,
  className: string,
  color?: string
) {
  const props = {
    size,
    strokeWidth: 1.75,
    className: `${color ? '' : 'text-accent-strong'} shrink-0 ${className}`,
    style: color ? { color } : undefined,
    'aria-hidden': true as const,
  };

  switch (key) {
    case 'utensils':
      return <UtensilsCrossed {...props} />;
    case 'home':
      return <Home {...props} />;
    case 'car':
      return <Car {...props} />;
    case 'shopping':
      return <ShoppingBag {...props} />;
    case 'zap':
      return <Zap {...props} />;
    case 'heart':
      return <HeartPulse {...props} />;
    case 'clapperboard':
      return <Clapperboard {...props} />;
    case 'plane':
      return <Plane {...props} />;
    case 'graduation':
      return <GraduationCap {...props} />;
    case 'coffee':
      return <Coffee {...props} />;
    case 'dumbbell':
      return <Dumbbell {...props} />;
    case 'music':
      return <Music {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
    case 'gift':
      return <Gift {...props} />;
    case 'wrench':
      return <Wrench {...props} />;
    case 'book':
      return <BookOpen {...props} />;
    case 'more':
    default:
      return <MoreHorizontal {...props} />;
  }
}

export function CategoryIcon({
  category,
  categories,
  iconKey,
  color,
  size = 18,
  className = '',
}: CategoryIconProps) {
  if (iconKey) {
    return renderIconByKey(iconKey, size, className, color);
  }

  const customDef = categories?.find((c) => c.name === category);
  if (customDef) {
    return renderIconByKey(customDef.icon, size, className, color ?? customDef.color);
  }

  const iconProps = {
    size,
    strokeWidth: 1.75,
    className: `text-accent-strong shrink-0 ${className}`,
    style: color ? { color } : undefined,
    'aria-hidden': true as const,
  };

  switch (category) {
    case 'Food & Dining':
      return <UtensilsCrossed {...iconProps} />;
    case 'Rent':
      return <Home {...iconProps} />;
    case 'Transport':
      return <Car {...iconProps} />;
    case 'Shopping':
      return <ShoppingBag {...iconProps} />;
    case 'Bills & Utilities':
      return <Zap {...iconProps} />;
    case 'Health':
      return <HeartPulse {...iconProps} />;
    case 'Entertainment':
      return <Clapperboard {...iconProps} />;
    case 'Travel':
      return <Plane {...iconProps} />;
    case 'Education':
      return <GraduationCap {...iconProps} />;
    case 'Salary & Retainer':
      return <Briefcase {...iconProps} />;
    case 'Investments':
      return <TrendingUp {...iconProps} />;
    case 'Advisory':
      return <Compass {...iconProps} />;
    case 'Rental Income':
      return <Building2 {...iconProps} />;
    case 'Other':
      return <MoreHorizontal {...iconProps} />;
    default:
      return <Landmark {...iconProps} />;
  }
}
