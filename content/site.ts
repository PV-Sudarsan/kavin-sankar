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
  /** Category tags from the portfolio copy, most important first. The first is used as the project type. */
  tags: string[];
  /** The one-line promise, e.g. "Bringing clarity to workforce operations." */
  headline: string;
  summary: string;
  kind: ProjectKind;
  /** Design tool, shown only when set. */
  tool?: string;
  /** External link (Dribbble, Behance, live site). Empty = the button is hidden. */
  href: string;
  hrefLabel: string;
  /** Path under /public, e.g. "/work/niha/cover.webp". Empty = generated preview. */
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

/** An article topic from the portfolio copy. With no `href` it is listed as coming soon. */
export interface Idea {
  title: string;
  tags: string[];
  summary: string;
  href?: string;
}

export const site = {
  name: 'Kavin Sankar',
  firstName: 'Kavin',
  role: 'Product designer',
  location: 'India',
  url: 'https://kavinsankar.design', // TODO(kavin): your real domain, used for SEO tags
  tagline: 'Clarity in complexity. Purpose in every interaction.',
  description:
    'I design digital products that balance human needs, business ambitions and visual precision, creating experiences that feel effortless to use.',
  /** Cut-out portrait under /public. */
  portrait: '/kavin.webp',
  portraitAlt: 'Kavin Sankar, smiling, in a white shirt',

  profile: {
    line: 'Designing at the intersection of human behaviour, technology and business.',
    availability: 'Available for new opportunities.',
  },

  about: {
    heading: 'The person behind the pixels',
    subheading: 'Curious by nature. Intentional by design.',
    body: [
      'I’m Kavin Sankar, a Product Designer based in India. I’m fascinated by how people interact with technology and what makes an unfamiliar product feel easy to use.',
      'My work spans mobile apps, enterprise platforms and websites. I enjoy questioning assumptions and finding simpler ways for people to accomplish their goals.',
      'I also explore motion and AI to test ideas and refine the details of an interaction.',
    ],
  },

  // TODO(kavin): "1+ years" next to internships since Jun 2024. Update it if you want it to match your timeline.
  stats: [
    { value: '1+', label: 'years in design' },
    { value: '8+', label: 'projects delivered' },
  ],
  /** The scrolling band under the hero. */
  disciplines: ['Product strategy', 'Product design', 'Visual design', 'Motion design', 'UI design', 'UX design', 'Logo design'],
  skills: [
    'Product thinking',
    'User research',
    'UX strategy',
    'UI design',
    'Information architecture',
    'Interaction design',
    'Motion design',
    'Prototyping',
    'Design systems',
    'Usability testing',
    'Accessibility',
    'AI-assisted design',
  ],
  tools: [
    { name: 'Figma', use: 'Interface design, prototypes and design systems', group: 'design' },
    { name: 'FigJam', use: 'Research, workshops and user flows', group: 'design' },
    { name: 'Framer', use: 'Interactive websites', group: 'design' },
    { name: 'Adobe Photoshop', use: 'Image editing and compositing', group: 'design' },
    { name: 'Adobe Illustrator', use: 'Vector graphics and visual assets', group: 'design' },
    { name: 'Adobe Premiere Pro', use: 'Video editing and visual storytelling', group: 'design' },
    { name: 'ChatGPT', use: 'Research and creative exploration', group: 'ai' },
    { name: 'Claude', use: 'Product analysis and prototyping', group: 'ai' },
    { name: 'Gemini', use: 'Multimodal research and ideation', group: 'ai' },
    { name: 'Google AI Studio', use: 'AI product prototypes', group: 'ai' },
    { name: 'Figma Make', use: 'Functional interface prototypes', group: 'ai' },
    { name: 'Claude Code', use: 'AI-assisted development', group: 'ai' },
  ] as { name: string; use: string; group: 'design' | 'ai' }[],

  services: {
    heading: 'What I bring to the table',
    intro: 'From defining the problem to refining the smallest interaction, I consider what people need and what the business wants to achieve.',
    items: [
      { title: 'Product design', icon: 'layers', body: 'I turn business challenges and user insights into product experiences, from early concepts to interfaces ready for development.' },
      { title: 'Research and strategy', icon: 'search', body: 'I study how people work, where they struggle and what alternatives they use. Those observations help me decide which problems to tackle first.' },
      { title: 'Web and mobile experiences', icon: 'devices', body: 'I design responsive interfaces with clear navigation and consistent behaviour across devices.' },
      { title: 'Interaction and motion', icon: 'motion', body: 'I use transitions and feedback to show what changed, confirm an action or guide attention to the next step.' },
      { title: 'Design systems', icon: 'system', body: 'I create reusable components and guidelines that help designers and developers make consistent decisions as a product grows.' },
      { title: 'AI-assisted design', icon: 'spark', body: 'I use AI to organise research, explore alternative approaches and prototype ideas, then review the results against the project’s goals.' },
    ],
    belief: 'I believe the measure of good design is how little effort it takes to understand.',
  },

  process: {
    heading: 'How I think and create',
    intro: 'Every project is different. I adapt my process to the challenge, the people involved and what we still need to learn.',
    steps: [
      { title: 'Understand', line: 'Start with the right questions.', body: 'I explore the business context, identify the audience and uncover the challenges worth solving.' },
      { title: 'Define', line: 'Create clarity from complexity.', body: 'I turn observations into priorities and map the steps people take to reach their goals.' },
      { title: 'Explore', line: 'Make room for possibilities.', body: 'I compare different approaches through sketches, user flows, wireframes and early prototypes.' },
      { title: 'Craft', line: 'Bring intention to every detail.', body: 'I shape the visual language, interaction patterns and components that make the product feel consistent.' },
      { title: 'Validate', line: 'Learn through real interactions.', body: 'I observe where people hesitate, gather feedback and refine the design.' },
      { title: 'Deliver', line: 'Carry the vision into development.', body: 'I prepare specifications, collaborate with developers and review the working product against the intended experience.' },
    ],
  },

  expertise: [
    { title: 'Product and strategy', body: 'Product thinking, user research, competitive analysis, problem definition and usability testing.' },
    { title: 'Experience design', body: 'UX design, information architecture, journey mapping, wireframing, prototyping and interaction design.' },
    { title: 'Visual design and motion', body: 'UI design, visual hierarchy, typography, colour, motion design and micro-interactions.' },
    { title: 'Systems and technology', body: 'Design systems, component architecture, responsive design, accessibility and AI-assisted workflows.' },
  ],

  contact: {
    heading: 'Good work starts with a conversation.',
    body: 'Whether you’re building something new, improving an existing product or looking for a designer to join your team, I’d love to hear what you have in mind.',
    availability: 'Open to freelance projects, creative collaborations and full-time opportunities.',
    email: '', // TODO(kavin): e.g. "hello@yourdomain.com". The contact form and email link stay off until set.
    linkedin: '', // TODO(kavin)
    dribbble: 'https://dribbble.com/', // TODO(kavin): your Dribbble profile URL
    behance: 'https://www.behance.net/', // TODO(kavin): your Behance profile URL
    resume: '', // TODO(kavin): "/kavin-sankar-resume.pdf" after adding it to /public
    /** Shown once a form service is connected. With email only, the form opens the visitor's email app instead. */
    confirmation: 'You’re all set. Thanks for reaching out. I’ve received your message and look forward to learning more about your ideas.',
  },

  worksIntro: 'From booking a doctor’s consultation to managing a workforce, these projects explore how design helps people make decisions and get things done.',

  // TODO(kavin): links. Each project's `href` is empty until you add its Dribbble, Behance or live URL.
  projects: [
    {
      slug: 'workforce',
      title: 'Workforce Management System',
      tags: ['Enterprise UX', 'SaaS dashboard'],
      headline: 'Bringing clarity to workforce operations.',
      summary: 'HR teams can review staffing across sites, check attendance and manage payroll in one place.',
      kind: 'web',
      href: '',
      hrefLabel: 'View the project',
      thumbnail: '', // TODO(kavin)
      palette: { bg: '#F4F6FB', primary: '#3A5BD9', accent: '#18B48C', ink: '#141A2E' },
    },
    {
      slug: 'nuixora-customer',
      title: 'Nuixora Customer Application Design',
      tags: ['Mobile UX', 'Interaction design'],
      headline: 'Making the next step clear.',
      summary: 'I mapped user flows and designed wireframes and screens to help people navigate the app and see what to do next.',
      kind: 'mobile',
      href: '',
      hrefLabel: 'View the project',
      thumbnail: '', // TODO(kavin)
      palette: { bg: '#F6F0FC', primary: '#761EAD', accent: '#E9A23B', ink: '#1E1030' },
    },
    {
      slug: 'nuixora-caregiver',
      title: 'Nuixora Caregiver Booking Mobile App',
      tags: ['Healthcare UX', 'Mobile booking'],
      headline: 'Making care easier to arrange.',
      summary: 'People can find a caregiver, schedule appointments, manage bookings and pay in one app.',
      kind: 'mobile',
      href: '',
      hrefLabel: 'View the project',
      thumbnail: '', // TODO(kavin)
      palette: { bg: '#FBF1F6', primary: '#9B3FC8', accent: '#3CB4A0', ink: '#2A1530' },
    },
    {
      slug: 'genetics-meditech',
      title: 'Genetics Meditech',
      tags: ['Healthcare', 'Product discovery'],
      headline: 'Building confidence through clear product information.',
      summary: 'Healthcare professionals can explore hygiene and infection-control products and enquire about the right options for their workplace.',
      kind: 'web',
      href: '',
      hrefLabel: 'View the project',
      thumbnail: '', // TODO(kavin)
      palette: { bg: '#EEF8F8', primary: '#0F8C95', accent: '#3E6FD8', ink: '#0F2A2E' },
    },
    {
      slug: 'fs-traders',
      title: 'FS Traders',
      tags: ['B2B', 'International trade'],
      headline: 'Connecting businesses across borders.',
      summary: 'The website helps buyers explore products, understand the company’s trading services and start a supplier conversation.',
      kind: 'web',
      href: '',
      hrefLabel: 'View the project',
      thumbnail: '', // TODO(kavin)
      palette: { bg: '#F5F3EE', primary: '#1F3A68', accent: '#C9A24A', ink: '#121A2B' },
    },
    {
      // TODO(kavin): drafted from the Doctors and Patient screens. Check the name, tags and wording.
      slug: 'homoeopathy-clinic',
      title: 'Homoeopathy Clinic',
      tags: ['Healthcare', 'Mobile experience'],
      headline: 'Bringing the clinic home.',
      summary: 'Two connected apps: patients book appointments, pay and consult a doctor by video, while doctors manage their day, patient records, reports and medicine orders.',
      kind: 'mobile',
      tool: 'Figma',
      href: '',
      hrefLabel: 'View the project',
      thumbnail: '/work/homoeopathy-clinic/cover.webp',
      gallery: [
        '/work/homoeopathy-clinic/patient.webp',
        '/work/homoeopathy-clinic/doctor-dashboard.webp',
        '/work/homoeopathy-clinic/doctor-appointments.webp',
        '/work/homoeopathy-clinic/doctor-report.webp',
      ],
      palette: { bg: '#F4F8FC', primary: '#0B4A82', accent: '#5DA9E9', ink: '#10243A' },
    },
    {
      slug: 'brainbric',
      title: 'Brainbric Innovations',
      tags: ['Corporate website', 'Responsive design'],
      headline: 'Translating a business vision into a digital identity.',
      summary: 'The website gives prospective clients a clear overview of services and helps candidates explore the team and open roles.',
      kind: 'web',
      tool: 'Figma',
      href: 'https://dribbble.com/shots/26381929-Brainbric-Innovative-Tech-Solutions-Website',
      hrefLabel: 'View on Dribbble',
      thumbnail: '/work/brainbric/cover.webp',
      gallery: ['/work/brainbric/home.webp', '/work/brainbric/about.webp', '/work/brainbric/team.webp'],
      palette: { bg: '#0E1430', primary: '#4F7BFF', accent: '#7CF2D2', ink: '#F4F6FF' },
    },
    {
      // TODO(kavin): drafted from the Niha screens. Check the name, tags and wording, and add the link.
      slug: 'niha',
      title: 'Niha',
      tags: ['Mobile experience', 'Lifestyle'],
      headline: 'One app for the everyday.',
      summary: 'People shop deals, order food and control the lights, fans and devices at home from a single app, with a chat assistant that takes commands like “Turn on the light.”',
      kind: 'mobile',
      tool: 'Figma',
      href: '',
      hrefLabel: 'View the project',
      thumbnail: '/work/niha/cover.webp',
      gallery: ['/work/niha/shopping.webp', '/work/niha/smart-home.webp'],
      palette: { bg: '#F3F6FC', primary: '#1565D8', accent: '#FFB400', ink: '#0F1A2E' },
    },
  ] satisfies Project[],

  // Oldest first, so the timeline and the plinths in the hall read left to right in time.
  experience: [
    {
      company: 'Sri Ethiraja Technologies',
      href: 'https://sriethirajatechnologies.com/',
      role: 'UI designer intern',
      period: 'Jun 2024 to Jul 2024',
      summary: 'I created wireframes and interactive prototypes, developing a foundation in visual hierarchy, usability and collaborative design.',
    },
    {
      company: 'Brainbric Innovations Pvt. Ltd.',
      href: 'https://www.brainbric.com/',
      role: 'UI/UX designer intern',
      period: 'Dec 2024 to Aug 2025',
      summary: 'I translated business requirements into user flows, interactive prototypes and responsive layouts for websites and applications.',
    },
    {
      company: 'Brainbric Innovations Pvt. Ltd.',
      href: 'https://www.brainbric.com/',
      role: 'Product designer',
      period: 'Jan 2026 to present',
      summary:
        'I design mobile apps, websites and enterprise dashboards. My work includes simplifying operational workflows, developing consistent interface patterns and translating complex requirements into screens people can navigate easily.',
    },
  ] satisfies Role[],

  ideas: {
    heading: 'Ideas and perspectives',
    intro: 'Personal observations on design, technology, human behaviour and the evolving role of creativity in a digital world.',
    // TODO(kavin): add `href` to each topic once the article is published.
    items: [
      { title: 'The art of making complexity feel simple', tags: ['Product design', 'UX principles'], summary: 'How structure, visual hierarchy and careful interactions help people find their way through complex products.' },
      { title: 'What will define a great Product Designer in 2030?', tags: ['Future of design', 'Artificial intelligence'], summary: 'A look at how AI might change the skills designers need and the decisions they make.' },
      { title: 'Designing for decisions', tags: ['UX psychology', 'Behavioural design'], summary: 'How the way we present choices can reduce uncertainty and help people decide with confidence.' },
      { title: 'The quiet power of motion in digital products', tags: ['Motion design', 'Interaction design'], summary: 'How a subtle transition can explain where something went, confirm a change or keep an interaction feeling natural.' },
      { title: 'Where AI ends and design judgement begins', tags: ['AI', 'Design thinking'], summary: 'Where AI helps me explore possibilities and why context, empathy and critical thinking still shape the final decision.' },
    ] as Idea[],
  },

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
