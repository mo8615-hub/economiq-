import { Home, BookOpen, Sparkles, LineChart, UserRound, MessageCircle, Layers, Activity, Target } from 'lucide-react';

export const PRIMARY_NAV = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/revision', label: 'Revision', icon: BookOpen },
  { href: '/exams', label: 'AI Exams', icon: Sparkles },
  { href: '/progress', label: 'Progress', icon: LineChart },
  { href: '/profile', label: 'Profile', icon: UserRound },
] as const;

export const SECONDARY_NAV = [
  { href: '/tutor', label: 'AI Tutor', icon: MessageCircle },
  { href: '/revision/flashcards', label: 'Flashcards', icon: Layers },
  { href: '/revision/diagrams', label: 'Diagrams', icon: Activity },
  { href: '/progress/mistakes', label: 'Mistake bank', icon: Target },
] as const;

export const isActive = (path: string, href: string) => (href === '/home' ? path === '/home' : path === href || path.startsWith(href + '/'));
