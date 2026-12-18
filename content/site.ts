/**
 * Single source of truth for every word on the site.
 *
 * Search this file for "TODO(kavin)" to find what still needs your input.
 * Leave a field as an empty string and the site hides it rather than
 * showing a broken link.
 */

export type ProjectKind = 'web' | 'mobile';

export interface Project {
  slug: string;
  title: string;
  type: string;
  kind: ProjectKind;
  tool: string;
  href: string;
  hrefLabel: string;
  /** Path under /public, e.g. "/work/zymoro.webp". Empty = generated preview. */
  thumbnail: string;
  /**
   * The case study, shown when a visitor opens the project. Leave it empty and the
   * page shows only the facts and the link. TODO(kavin): add a few short sections
   * per project, e.g. { heading: 'The brief', body: ['...'] }, then 'Approach', 'Outcome'.
   */
  story?: { heading: string; body: string[] }[];
  /** Extra images for the case study, paths under /public. */
  gallery?: string[];
  /** Colours used by the generated preview when no thumbnail is set. */
  palette: { bg: string; primary: string; accent: string; ink: string };
}

export interface Role {
  company: string;
  href: string;
  role: string;
  period: string;
  summary: string;
}

export interface Post {
  slug: string;
  title: string;
  date: string; // ISO
  readMinutes: number;
  excerpt: string;
  sections: { heading: string; body: string[] }[];
}

export const site = {
  name: 'Kavin Sankar',
  firstName: 'Kavin',
  role: 'UI/UX designer',
  url: 'https://kavinsankar.design', // TODO(kavin): your real domain, used for SEO tags
  description:
    'As a UI/UX designer, I create digital experiences that are visually appealing, easy to use, and intuitive.',
  bio: 'Passionate about creating intuitive and engaging user experiences. Specialize in transforming ideas into beautifully crafted products.',

  // TODO(kavin): the old site said "1+ years" while listing internships from
  // Jun 2024. Update the number if you want it to match your timeline.
  stats: [
    { value: '1+', label: 'years of experience' },
    { value: '8+', label: 'projects completed' },
    { value: '2+', label: 'clients' },
  ],
  skills: ['Dynamic animation', 'Motion design'],
  tools: [
    { name: 'Figma', use: 'UI/UX design' },
    { name: 'Adobe XD', use: 'UI design' },
    { name: 'Photoshop', use: 'Poster design' },
    { name: 'Illustrator', use: 'Illustration' },
    { name: 'ChatGPT', use: 'AI assistant' },
  ],

  contact: {
    email: '', // TODO(kavin): e.g. "hello@yourdomain.com". Hidden until set.
    linkedin: '', // TODO(kavin)
    dribbble: 'https://dribbble.com/', // TODO(kavin): your Dribbble profile URL
    behance: 'https://www.behance.net/', // TODO(kavin): your Behance profile URL
    resume: '', // TODO(kavin): "/kavin-sankar-resume.pdf" after adding it to /public
  },

  projects: [
    {
      slug: 'course-platform',
      title: 'E-Commerce & Online Course Platform',
      type: 'Website design',
      kind: 'web',
      tool: 'Figma',
      href: 'https://dribbble.com/shots/26490848-E-Commerce-Online-Course-Platform-Design',
      hrefLabel: 'View on Dribbble',
      thumbnail: '', // TODO(kavin)
      palette: { bg: '#FFF7EC', primary: '#FF7A1A', accent: '#2B2D42', ink: '#1E1E24' },
    },
    {
      slug: 'brainbric',
      title: 'Brainbric Innovations',
      type: 'Website design',
      kind: 'web',
      tool: 'Figma',
      href: 'https://dribbble.com/shots/26381929-Brainbric-Innovative-Tech-Solutions-Website',
      hrefLabel: 'View on Dribbble',
      thumbnail: '', // TODO(kavin)
      palette: { bg: '#0E1430', primary: '#4F7BFF', accent: '#7CF2D2', ink: '#F4F6FF' },
    },
    {
      slug: 'zymoro',
      title: 'Zymoro',
      type: 'Automobile service app landing page',
      kind: 'web',
      tool: 'Figma',
      href: 'https://dribbble.com/shots/26381888-Zymoro-Modern-Automobile-Service-App-Landing-Page',
      hrefLabel: 'View on Dribbble',
      thumbnail: '', // TODO(kavin)
      palette: { bg: '#F2F4F3', primary: '#E63946', accent: '#1D3557', ink: '#111418' },
    },
    {
      slug: 'niha',
      title: 'Niha Shopping',
      type: 'Mobile app design',
      kind: 'mobile',
      tool: 'Figma',
      // TODO(kavin): this URL is a smart-home automation project, not Niha
      // Shopping. Replace it with the right Behance link.
      href: 'https://www.behance.net/gallery/219541659/Smart-home-automation-app',
      hrefLabel: 'View on Behance',
      thumbnail: '', // TODO(kavin)
      palette: { bg: '#FDF1F4', primary: '#D63F78', accent: '#FFC857', ink: '#2A1520' },
    },
    {
      slug: 'abc-health',
      title: 'ABC Health Care',
      type: 'Mobile app design',
      kind: 'mobile',
      tool: 'Figma',
      href: 'https://www.behance.net/gallery/219542547/Health-Care-App',
      hrefLabel: 'View on Behance',
      thumbnail: '', // TODO(kavin)
      palette: { bg: '#EEF8F6', primary: '#14A38B', accent: '#5B8DEF', ink: '#10302B' },
    },
    {
      slug: 'data-center',
      title: 'Staff Data Center App',
      type: 'Mobile app design',
      kind: 'mobile',
      tool: 'Figma',
      href: 'https://dribbble.com/shots/26381940-Staff-Data-Center-App',
      hrefLabel: 'View on Dribbble',
      thumbnail: '', // TODO(kavin)
      palette: { bg: '#F3F1FF', primary: '#6246EA', accent: '#2CB67D', ink: '#1A1530' },
    },
  ] satisfies Project[],

  // TODO(kavin): both Brainbric entries overlap with each other on the old
  // site's wording. Check the dates and summaries.
  experience: [
    {
      company: 'Sri Ethiraja Technologies',
      href: 'https://sriethirajatechnologies.com/',
      role: 'UI designer intern',
      period: 'Jun 2024 to Jul 2024',
      summary: 'Designed wireframes, prototypes and interactive layouts.',
    },
    {
      company: 'Brainbric Innovations Pvt Ltd',
      href: 'https://www.brainbric.com/',
      role: 'Design intern',
      period: 'Dec 2024 to Aug 2025',
      summary: 'Created a range of designs across client projects and grew my craft considerably.',
    },
    {
      company: 'Brainbric Innovations Pvt Ltd',
      href: 'https://www.brainbric.com/',
      role: 'UI/UX design intern',
      period: 'Jan 2026 to present',
      summary:
        'Design application and dashboard interfaces, improving usability, layout structure and visual consistency.',
    },
  ] satisfies Role[],

  // TODO(kavin): these are condensed from your old posts. Paste your original
  // wording into `body` if you prefer it. The old site shows Feb 4, 2025.
  posts: [
    {
      slug: 'crafting-exceptional-app-designs',
      title: 'Crafting exceptional app designs',
      date: '2025-02-04',
      readMinutes: 7,
      excerpt: 'Seven principles I return to when designing an app people keep using.',
      sections: [
        {
          heading: 'Start with the people using it',
          body: [
            'Interviews, surveys and personas tell you who you are designing for. A journey map shows where they get stuck.',
            'Keep core actions within one or two taps and ask for as little as possible in forms.',
          ],
        },
        {
          heading: 'Make navigation obvious',
          body: [
            'Use patterns people already know, highlight where they are, and keep key features within three taps.',
            'Bottom navigation suits three to five sections. Put secondary items in a menu, and never hide an essential action behind a gesture alone.',
          ],
        },
        {
          heading: 'Build on a consistent, scalable system',
          body: [
            'A design system such as Material Design or Apple’s Human Interface Guidelines keeps type, spacing and icons consistent across screens.',
            'Use size, colour and contrast to set hierarchy, and keep the primary action easy to find.',
          ],
        },
        {
          heading: 'Design for everyone',
          body: [
            'Meet WCAG contrast, make touch targets at least 48 × 48 dp, label images for screen readers, and let text scale.',
          ],
        },
        {
          heading: 'Use microinteractions with care',
          body: [
            'Button feedback, loading states, swipe actions and onboarding all benefit from motion. Keep it between 200 and 300 ms and never let it get in the way.',
          ],
        },
        {
          heading: 'Go mobile first',
          body: ['Design for phones and tablets, in portrait and landscape, without losing key elements on any screen.'],
        },
        {
          heading: 'Treat speed as a feature',
          body: ['Use WebP or SVG images, fewer API calls, lazy loading and GPU-friendly animation. Slow apps lose people.'],
        },
      ],
    },
    {
      slug: 'crafting-high-converting-landing-pages',
      title: 'Creating websites and landing pages with high impact',
      date: '2025-02-04',
      readMinutes: 7,
      excerpt: 'Eight things that turn a landing page from a brochure into something that converts.',
      sections: [
        {
          heading: 'Be clear about the goal',
          body: [
            'Decide whether the page exists for leads, sales or a product showcase, what one action you want, and who it is for.',
            'The headline should state the value in plain words.',
          ],
        },
        {
          heading: 'Set a strong visual hierarchy',
          body: ['Guide the eye with contrast, type and spacing along a Z or F pattern, and keep the key message above the fold.'],
        },
        {
          heading: 'Stay minimal and engaging',
          body: ['Use white space, two or three typefaces at most, quality visuals, and nothing that slows the page down.'],
        },
        {
          heading: 'Design responsive and mobile first',
          body: ['Flexible grids, scalable images and tap targets of at least 48 px. Test on desktop, tablet and phone.'],
        },
        {
          heading: 'Write calls to action that say what happens',
          body: ['“Get started” beats “Click here”. Give the button a contrasting colour and place it where the decision happens.'],
        },
        {
          heading: 'Load fast',
          body: ['WebP images, lazy loading, caching and a CDN. Cut any animation that delays content.'],
        },
        {
          heading: 'Add meaningful interaction',
          body: ['Hover states, progress indicators, live form validation and calculators help people decide.'],
        },
        {
          heading: 'Help search engines help you',
          body: ['Use a clean H1 to H3 structure, concise meta descriptions, and descriptive file names and alt text.'],
        },
      ],
    },
  ] satisfies Post[],
};

export type Site = typeof site;
