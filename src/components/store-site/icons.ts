import {
  BadgeCheck, RotateCcw, ShieldCheck, Truck, Package, Award, Ruler, Wrench, Gem, Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { TrustIcon } from "@/lib/site-industries";

/** Trust-strip icon keys (lib/site-industries.ts) -> lucide icons. */
export const TRUST_ICONS: Record<TrustIcon, LucideIcon> = {
  verified: BadgeCheck,
  returns: RotateCcw,
  secure: ShieldCheck,
  delivery: Truck,
  package: Package,
  quality: Award,
  size: Ruler,
  warranty: Wrench,
  gem: Gem,
  sparkle: Sparkles,
};
