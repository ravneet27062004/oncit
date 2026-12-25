import React from 'react';
import {
  Droplets,
  Filter,
  Hammer,
  Lock,
  Settings,
  ShieldCheck,
  Truck,
  Utensils,
  Video,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Zap,
  Droplets,
  Hammer,
  Filter,
  Utensils,
  Wind,
  Video,
  Lock,
  Truck,
  Wrench,
  Settings,
  ShieldCheck,
};

export const ServiceIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'w-5 h-5',
}) => {
  const IconComponent = ICON_MAP[name] ?? Wrench;
  return <IconComponent className={className} />;
};
