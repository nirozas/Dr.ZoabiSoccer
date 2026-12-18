import {
  Activity,
  Award,
  BarChart3,
  Brain,
  CheckCircle2,
  Compass,
  Facebook,
  Flame,
  Globe,
  Instagram,
  LineChart,
  Linkedin,
  Mail,
  MessageCircle,
  Phone,
  Shield,
  Star,
  Target,
  Timer,
  TrendingUp,
  Trophy,
  Twitter,
  User,
  Users,
  Youtube,
  Zap,
  type LucideIcon,
} from "lucide-react";

export const FEATURE_ICON_MAP: Record<string, LucideIcon> = {
  Users,
  User,
  Award,
  Target,
  TrendingUp,
  BarChart3,
  Zap,
  LineChart,
  Brain,
  Activity,
  Trophy,
  Shield,
  Flame,
  Timer,
  Compass,
  Star,
  CheckCircle2,
};

export const SOCIAL_ICON_MAP: Record<string, LucideIcon> = {
  Instagram,
  Twitter,
  Youtube,
  Facebook,
  Linkedin,
  Globe,
  Mail,
  Phone,
  MessageCircle,
};

export const FEATURE_ICON_OPTIONS = Object.keys(FEATURE_ICON_MAP);
export const SOCIAL_ICON_OPTIONS = Object.keys(SOCIAL_ICON_MAP);

export function getFeatureIcon(name: string): LucideIcon {
  return FEATURE_ICON_MAP[name] ?? Star;
}

export function getSocialIcon(name: string): LucideIcon {
  return SOCIAL_ICON_MAP[name] ?? Globe;
}
