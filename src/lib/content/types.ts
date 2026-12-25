import { z } from 'zod';

export const NavLinkSchema = z.object({
  label: z.string(),
  href: z.string(),
});

export const SiteSchema = z.object({
  brand: z.object({
    name: z.string(),
    wordmark: z.string(),
    alias: z.string(),
    tagline: z.string(),
    favicon: z.string(),
  }),
  theme: z.object({
    background: z.string(),
    surface: z.string(),
    surfaceElevated: z.string(),
    border: z.string(),
    text: z.string(),
    textMuted: z.string(),
    accent: z.string(),
  }),
  nav: z.object({
    links: z.array(NavLinkSchema),
    resume: NavLinkSchema,
  }),
  seo: z.object({
    defaultTitle: z.string(),
    defaultDescription: z.string(),
    keywords: z.array(z.string()),
    ogImage: z.string(),
    twitter: z.string(),
    url: z.string(),
  }),
  footer: z.object({
    note: z.string(),
  }),
  newsletter: z.object({
    heading: z.string(),
    pitch: z.string(),
    cta: z.string(),
    href: z.string().url(),
  }),
});

export const ProfileSchema = z.object({
  hero: z.object({
    greeting: z.string(),
    name: z.string(),
    alias: z.string(),
    role: z.string(),
    headline: z.string(),
    bio: z.string(),
    avatar: z.string(),
    ctas: z.array(
      z.object({
        label: z.string(),
        href: z.string(),
        variant: z.enum(['primary', 'secondary']),
      })
    ),
  }),
  resume: z.object({
    label: z.string(),
    href: z.string(),
    filename: z.string(),
  }),
});

export const AboutSchema = z.object({
  title: z.string(),
  intro: z.string(),
  bio: z.array(z.string()),
  highlights: z.array(z.string()),
  location: z.string(),
});

export const SkillsSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  categories: z.array(
    z.object({
      name: z.string(),
      items: z.array(z.string()),
    })
  ),
  interests: z
    .object({
      title: z.string(),
      items: z.array(z.string()),
    })
    .optional(),
});

export const ProjectSchema = z.object({
  slug: z.string(),
  title: z.string(),
  summary: z.string(),
  role: z.string(),
  thumb: z.string(),
  liveUrl: z.string(),
  githubUrl: z.string(),
  stack: z.array(z.string()),
  kpis: z.array(z.object({ label: z.string(), value: z.string() })),
  challenge: z.string(),
  approach: z.array(z.string()),
});

export const ProjectsSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  items: z.array(ProjectSchema),
});

export const ToolCategorySchema = z.enum([
  'Dev',
  'Security/Recon',
  'Finance/India',
  'Sharing',
]);

export const ToolSchema = z.object({
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  category: ToolCategorySchema,
  icon: z.string(),
  url: z.string(),
});

export const ToolsSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  items: z.array(ToolSchema),
});

export const AppCategorySchema = z.enum([
  'Writing',
  'Utilities',
  'Personal',
  'Client work',
]);

export const AppSchema = z.object({
  slug: z.string(),
  /** Decorative 16:9 artwork for the card, under public/. */
  banner: z.string().startsWith('/images/apps/'),
  name: z.string(),
  url: z.string().url(),
  tagline: z.string(),
  description: z.string(),
  category: AppCategorySchema,
  stack: z.array(z.string()),
  platform: z.array(z.string()),
  githubUrl: z.string().url().optional(),
  caseStudyHref: z.string().optional(),
  status: z.enum(['live', 'beta']),
});

export const AppsSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  items: z.array(AppSchema),
});

export const ExperienceRoleSchema = z.object({
  title: z.string(),
  employmentType: z.string().optional(),
  period: z.string(),
  duration: z.string().optional(),
  location: z.string().optional(),
  description: z.string(),
  skills: z.array(z.string()).optional(),
});

export const ExperienceItemSchema = z.object({
  company: z.string(),
  location: z.string().optional(),
  period: z.string(),
  duration: z.string().optional(),
  url: z.string().optional(),
  roles: z.array(ExperienceRoleSchema),
});

export const ExperienceSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  items: z.array(ExperienceItemSchema),
});

export const ServicesSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  items: z.array(
    z.object({
      icon: z.string(),
      title: z.string(),
      description: z.string(),
    })
  ),
});

export const ContactSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  email: z.string(),
  social: z.array(
    z.object({
      platform: z.string(),
      label: z.string(),
      url: z.string(),
      handle: z.string(),
    })
  ),
});

export const BlogPostSchema = z.object({
  title: z.string(),
  url: z.string(),
  date: z.string().optional(),
});

export const BlogPlatformSchema = z.object({
  id: z.string(),
  name: z.string(),
  profileUrl: z.string(),
  icon: z.string(),
  linkLabel: z.string().optional(),
  posts: z.array(BlogPostSchema),
});

export const BlogsSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  platforms: z.array(BlogPlatformSchema),
});

export const HireSchema = z.object({
  eyebrow: z.string(),
  headline: z.string(),
  intro: z.string(),
  traveller: z.string(),
  packages: z.object({
    title: z.string(),
    subtitle: z.string(),
    items: z.array(
      z.object({
        icon: z.enum(['code', 'cloud', 'cpu']),
        title: z.string(),
        lead: z.boolean().optional(),
        leadLabel: z.string().optional(),
        points: z.array(z.string()),
      })
    ),
  }),
  pricing: z.object({
    title: z.string(),
    body: z.string(),
  }),
  process: z.object({
    title: z.string(),
    steps: z.array(
      z.object({
        title: z.string(),
        body: z.string(),
      })
    ),
    location: z.string(),
  }),
  work: z.object({
    title: z.string(),
    subtitle: z.string(),
    slugs: z.array(z.string()),
  }),
  booking: z.object({
    prompt: z.string(),
    label: z.string(),
    href: z.string(),
    cal: z.string(),
    telegramLabel: z.string(),
    telegramHref: z.string(),
  }),
  faq: z.object({
    title: z.string(),
    items: z.array(
      z.object({
        question: z.string(),
        answer: z.string(),
      })
    ),
  }),
});

export type SiteContent = z.infer<typeof SiteSchema>;
export type ProfileContent = z.infer<typeof ProfileSchema>;
export type AboutContent = z.infer<typeof AboutSchema>;
export type SkillsContent = z.infer<typeof SkillsSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type ProjectsContent = z.infer<typeof ProjectsSchema>;
export type Tool = z.infer<typeof ToolSchema>;
export type ToolCategory = z.infer<typeof ToolCategorySchema>;
export type App = z.infer<typeof AppSchema>;
export type AppCategory = z.infer<typeof AppCategorySchema>;
export type AppsContent = z.infer<typeof AppsSchema>;
export type ToolsContent = z.infer<typeof ToolsSchema>;
export type ExperienceContent = z.infer<typeof ExperienceSchema>;
export type ServicesContent = z.infer<typeof ServicesSchema>;
export type ContactContent = z.infer<typeof ContactSchema>;
export type BlogsContent = z.infer<typeof BlogsSchema>;
export type BlogPlatform = z.infer<typeof BlogPlatformSchema>;
export type HireContent = z.infer<typeof HireSchema>;
