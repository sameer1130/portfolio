/**
 * Single source of truth for every piece of content on the page.
 * Sourced from Sameer-Kamble-Resume.pdf, the Vercel deployments and github.com/sameer1130.
 */

export const site = {
  name: "Sameer Kamble",
  firstName: "Sameer",
  role: "Full Stack Software Engineer",
  location: "Mumbai, India",
  timeZone: "Asia/Kolkata",
  email: "sameerkamble1130@gmail.com",
  phone: "+91 90047 31159",
  resume: "/Sameer-Kamble-Resume.pdf",
  github: "https://github.com/sameer1130",
  linkedin: "https://www.linkedin.com/in/sameer-kamble11/",
  available: true,
  url: "https://www.sameerkamble.com",
} as const;

export const nav = [
  { id: "work", label: "Work" },
  { id: "record", label: "Record" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
] as const;

export const bio = [
  "I'm a full stack engineer with 2+ years of full-time experience building scalable, cloud-native applications, and a bias toward the backend. Front-end work is familiar territory, but the thrill is in architecting the core systems that make a seamless experience possible in the first place.",
  "Most of my day is Django, Python and React/Next.js: production REST APIs, asynchronous pipelines on Celery and Redis, and event-driven workflows that keep long jobs off the request path. I've shipped across AWS, GCP and Azure.",
  "I hold an M.Eng in Software Engineering from Concordia University in Montréal. Outside client work I build things that push on distributed systems, real-time transport and payments.",
];

export const services = [
  {
    title: "Backend & APIs",
    description:
      "Production REST APIs in Django and Node: typed contracts, relational data models and throughput that holds up under load.",
    tags: ["Django", "DRF", "Node.js", "PostgreSQL"],
  },
  {
    title: "Async & Event Pipelines",
    description:
      "Celery, Kafka and Redis for non-blocking background processing, chained triggers and reliable event-driven workflows.",
    tags: ["Celery", "Kafka", "Redis"],
  },
  {
    title: "Cloud & DevOps",
    description:
      "Multi-cloud deployments across AWS, GCP and Azure with Docker, Kubernetes and CI/CD that makes releases boring.",
    tags: ["AWS", "Docker", "Kubernetes", "CI/CD"],
  },
  {
    title: "Product Front-ends",
    description:
      "React, Next.js and Vue interfaces, including interactive analytics dashboards that turn raw data into decisions.",
    tags: ["Next.js", "Vue.js", "Chart.js"],
  },
];

export type Project = {
  n: string;
  title: string;
  kind: string;
  year: string;
  description: string;
  tags: string[];
  image?: string;
  live?: string;
  github?: string;
  /** shown as a small caveat chip next to the links */
  note?: string;
};

export const projects: Project[] = [
  {
    n: "01",
    title: "The Press Company",
    kind: "Editorial studio site",
    year: "2026",
    description:
      "An editorial-brand site built like a printed issue: volume/issue masthead, switchable themes and a type system that carries the whole layout.",
    tags: ["Next.js", "JavaScript", "Motion"],
    image: "/Images/projects/press-company.jpeg",
    live: "https://the-press-company.vercel.app",
    github: "https://github.com/sameer1130/the-press-company",
  },
  {
    n: "02",
    title: "Hayas",
    kind: "Private real estate, Montréal",
    year: "2026",
    description:
      "A private-listings site for a Montréal real-estate practice: portfolio browsing, enquiry capture and a restrained typographic identity.",
    tags: ["Next.js", "TypeScript", "Tailwind"],
    image: "/Images/projects/real-estate.jpeg",
    live: "https://real-estate-three-sable.vercel.app",
    github: "https://github.com/sameer1130/real-estate",
  },
  {
    n: "03",
    title: "AbhigyaArt",
    kind: "Jewellery storefront",
    year: "2026",
    description:
      "A custom Shopify storefront for a Maharashtrian and anti-tarnish jewellery label: theme development, collection templates, product pages and checkout flow.",
    tags: ["Shopify", "Liquid", "Storefront"],
    image: "/Images/projects/abhigyaart.jpeg",
    live: "https://abhigyaart.com",
    note: "Opens to the public soon. The domain is still password-gated.",
  },
  {
    n: "04",
    title: "Redefine Gaming",
    kind: "Web3 gaming landing",
    year: "2025",
    description:
      "An awwwards-style landing for a metagame platform: full-bleed video, scroll-driven type and a nav that gets out of the way.",
    tags: ["JavaScript", "GSAP", "Motion"],
    image: "/Images/projects/awwards.jpeg",
    live: "https://awwards-dusky.vercel.app",
    github: "https://github.com/sameer1130/awwards",
  },
  {
    n: "05",
    title: "Mini Job Board",
    kind: "Two-sided job portal",
    year: "2025",
    description:
      "Candidates browse and apply, companies post and manage listings: one app, two role-scoped surfaces over a shared API.",
    tags: ["TypeScript", "Next.js", "PostgreSQL"],
    image: "/Images/projects/job-portal.jpeg",
    live: "https://job-portal-eight-ochre.vercel.app",
    github: "https://github.com/sameer1130/job_portal",
  },
  {
    n: "06",
    title: "SaaS Workflow Automation",
    kind: "Zapier-style engine",
    year: "2024",
    description:
      "End-to-end automation platform with a Kafka producer–consumer architecture driving real-time event processing and chained trigger-action flows.",
    tags: ["Next.js", "Express", "Kafka", "Prisma"],
    image: "/Images/3d-email.jpg",
    github: "https://github.com/sameer1130/Zapier",
  },
  {
    n: "07",
    title: "EmoSense",
    kind: "Emotion & stress detection",
    year: "2024",
    description:
      "Real-time stress detection from eye-tracking, with normalisation for variable lighting. Adaptive UI adjustments cut self-reported stress by 25%.",
    tags: ["Python", "TensorFlow", "Flask"],
    image: "/Images/3d-webpage.jpg",
  },
  {
    n: "08",
    title: "Centralized Exchange",
    kind: "Wallet as a service",
    year: "2024",
    description:
      "Custodial exchange and wallet platform: account abstraction, balance ledgers and transaction settlement behind a typed API.",
    tags: ["TypeScript", "Postgres", "Prisma", "Turborepo"],
    image: "/Images/d-wallet.jpeg",
    github: "https://github.com/sameer1130/wallet-as-a-service",
  },
  {
    n: "09",
    title: "Shortly",
    kind: "URL shortener",
    year: "2024",
    description:
      "Link shortening with click analytics: short-code generation, redirect handling and a per-link stats view.",
    tags: ["TypeScript", "React", "REST"],
    image: "/Images/projects/url-shortener.jpeg",
    live: "https://url-eosin.vercel.app",
    github: "https://github.com/sameer1130/url",
  },
  {
    n: "10",
    title: "IP Address Tracker",
    kind: "Geolocation tool",
    year: "2024",
    description:
      "Resolves any IP or domain to a live map position with ISP and timezone metadata, rendered on an interactive Leaflet map.",
    tags: ["TypeScript", "Leaflet", "REST"],
    image: "/Images/projects/ip-tracker.jpeg",
    live: "https://ip-tracker-rouge.vercel.app",
    github: "https://github.com/sameer1130/IP-tracker",
  },
  {
    n: "11",
    title: "Pothole Detection",
    kind: "Android application",
    year: "2023",
    description:
      "Android app running a custom-trained YOLO model for live pothole detection, captures GPS coordinates and auto-files municipal complaints.",
    tags: ["Java", "Android", "YOLO", "Python"],
    image: "/Images/3d-map.jpg",
  },
  {
    n: "12",
    title: "Metristics",
    kind: "Statistical calculator",
    year: "2023",
    description:
      "A statistics engine built to spec with a full test suite (mean, median, mode and dispersion) behind a clean desktop front end.",
    tags: ["Python", "Testing"],
    image: "/Images/3d-calci.jpg",
    github: "https://github.com/sameer1130/METRICSTICS",
  },
];

/**
 * The projects you walk through, in order. `silk` is the warp and weft of its cloth;
 * `print` is a screenshot, or a block-print motif for work with no interface to show.
 */
export const walk = [
  { n: "06", silk: ["#2130d8", "#ff6fae"], print: "relay" },
  { n: "01", silk: ["#6b1fb5", "#ff7a3c"], print: "shot" },
  { n: "08", silk: ["#157a2c", "#d9e21f"], print: "ledger" },
  { n: "02", silk: ["#0077c8", "#8fe8cf"], print: "shot" },
  { n: "07", silk: ["#c10f3a", "#ff9ccf"], print: "eye" },
  { n: "03", silk: ["#00706a", "#ffc233"], print: "shot" },
] as const;

/**
 * Measured results, all from the résumé. Each is a reduction, so each can be shown as
 * a hundred blades with that many blown away.
 */
export const effects = [
  { cut: 40, what: "average API response latency", where: "Django REST APIs at PixelDust" },
  { cut: 70, what: "third-party data-fetch time", where: "automation across AWS, GCP and Azure" },
  { cut: 25, what: "stress reported by users", where: "EmoSense, adaptive UI from eye tracking" },
  { cut: 30, what: "design-to-code turnaround", where: "first internship, ABM Knowledgeware" },
] as const;

export const experience = [
  {
    force: 7,
    company: "PixelDust Technologies Pvt. Ltd.",
    role: "Full Stack Developer",
    period: "Mar 2025 – Present",
    location: "Mumbai, India",
    current: true,
    bullets: [
      "Designed and maintained production REST APIs with Django and Django REST Framework, improving backend throughput and cutting average response latency by 40%.",
      "Integrated multi-cloud services across AWS (boto3), GCP and Azure; wrote automation scripts that reduced third-party API data-fetch time by 70%.",
      "Built asynchronous task pipelines with Celery, Redis and Django signals, enabling non-blocking background processing and reliable event-driven workflows.",
      "Delivered interactive analytics dashboards in Vue.js and Chart.js, giving stakeholders real-time data visualisation.",
      "Worked in agile sprints with cross-functional product and design teams, shipping on schedule with unit and integration test coverage.",
    ],
  },
  {
    force: 3,
    company: "Dynacons Systems and Solutions Ltd.",
    role: "Software Developer Intern",
    period: "Jan 2021 – Jun 2021",
    location: "Mumbai, India",
    bullets: [
      "Built Python backend modules feeding data-processing pipelines and business logic under senior developer mentorship.",
      "Wrote Python scripts for automated data processing and supported PostgreSQL and MySQL database operations.",
      "Took part in agile workflows: daily standups, code reviews and debugging sessions.",
      "Used Git for version control across assigned feature branches, keeping a clean commit history.",
    ],
  },
  {
    force: 2,
    company: "ABM Knowledgeware Ltd.",
    role: "Web Developer Intern",
    period: "Jun 2020 – Aug 2020",
    location: "Mumbai, India",
    bullets: [
      "Converted Figma mockups into responsive, pixel-perfect pages with HTML5, CSS3 and JavaScript, cutting design-to-code turnaround by 30%.",
      "Developed interactive browser-based games in vanilla JavaScript, measurably increasing engagement and time on platform.",
      "Debugged cross-browser front-end issues with Chrome DevTools, improving page load stability across releases.",
    ],
  },
];

/** The scale's own wording for what each force looks like on land. */
export const beaufort: Record<number, { name: string; seen: string }> = {
  1: { name: "Light air", seen: "Direction shown by smoke drift, but not by wind vanes." },
  2: { name: "Light breeze", seen: "Wind felt on face. Leaves rustle." },
  3: { name: "Gentle breeze", seen: "Leaves and small twigs in constant motion. Light flags extended." },
  5: { name: "Fresh breeze", seen: "Small trees in leaf begin to sway." },
  7: { name: "Near gale", seen: "Whole trees in motion." },
};

export const education = [
  {
    force: 5,
    degree: "M.Eng, Software Engineering",
    school: "Concordia University",
    location: "Montréal, Canada",
    period: "Sept 2022 – May 2024",
  },
  {
    force: 1,
    degree: "B.Eng, Computer Engineering",
    school: "University of Mumbai",
    location: "Mumbai, India",
    period: "Aug 2017 – Aug 2021",
  },
];

export const stack = [
  {
    group: "Languages",
    items: ["Java", "Python", "JavaScript", "TypeScript", "C++"],
  },
  {
    group: "Frontend",
    items: ["React", "Next.js", "Vue.js", "HTML5", "CSS3", "Tailwind CSS"],
  },
  {
    group: "Backend & APIs",
    items: ["Django", "Django REST Framework", "Node.js", "Express", "GraphQL", "gRPC", "WebSockets", "REST APIs"],
  },
  {
    group: "Databases",
    items: ["PostgreSQL", "MongoDB", "Redis", "MySQL", "Prisma ORM", "SQL"],
  },
  {
    group: "Cloud & DevOps",
    items: ["AWS (boto3, EC2, S3)", "GCP", "Microsoft Azure", "Docker", "Kubernetes", "Git", "CI/CD"],
  },
  {
    group: "Messaging & Observability",
    items: ["Apache Kafka", "Celery", "Prometheus", "Grafana", "WebRTC"],
  },
  {
    group: "Architecture",
    items: ["Microservices", "Event-Driven Architecture", "Monorepo", "Turborepo", "Zod", "Chart.js"],
  },
];
