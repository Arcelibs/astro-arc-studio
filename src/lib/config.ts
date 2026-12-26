export type Project = {
  title: string;
  type: string;
  description: string;
  image?: string;
} & ({ post: string; href?: never } | { href: string; post?: never });

export interface SiteConfig {
  url: string;
  brand: string;
  title: string;
  description: string;
  author: string;
  location: string;
  timezone: string;
  defaultMode: 'light' | 'dark' | 'system';
  intro: string[];
  about: string[];
  socials: Array<{ label: string; href: string }>;
  computer: { light: string; dark: string; alt: string };
  homePosts: number;
  projects: Project[];
}
