/**
 * Everything the site says lives here. Edit this file to update the portfolio.
 * Brand logos use Simple Icons slugs (https://simpleicons.org); `null` = text only.
 */

export const profile = {
  name: "Shibil Basith",
  first: "Shibil",
  last: "Basith",
  role: "Full-Stack Engineer",
  headline: "Full-Stack Engineer | AI Systems | Cloud & Application Architecture",
  location: "Malappuram, Kerala, India",
  email: "shibilbasith1@gmail.com",
  github: "https://github.com/shibilbasith",
  linkedin: "https://www.linkedin.com/in/shibil-basith1",
  resume: "/resume/shibil-basith-resume.pdf",
  description:
    "Full-stack engineer building AI agents, RAG systems, real-time apps and the AWS infrastructure under them. React, Next.js, Node.js, TypeScript.",
};

export const hero = {
  // max ~20 words
  lead: "I design, build and ship full-stack products:",
  highlight: "AI agents, RAG systems,",
  tail: "real-time apps and the AWS infrastructure under them.",
};

export const about = {
  bio: [
    {
      before: "I'm a full-stack engineer at Infinite Open Source Solutions in Calicut. I own features ",
      mark: "end to end",
      after: ": the architecture, the React and Node code, the AWS setup and the production deploy.",
    },
    {
      before: "Lately most of my time goes into ",
      mark: "AI systems",
      after: ": RAG pipelines, MCP servers and multi-agent workflows that do real work.",
    },
  ],
  years: 4,
  education: {
    degree: "B.Sc. Computer Science",
    school: "Fathima Arts and Science College, Nilambur",
    period: "2019 - 2022",
  },
  award: {
    title: "Best React & Node Developer",
    org: "IOSS",
    periods: [
      { label: "Jan-Jun", year: "2024" },
      { label: "Jun-Dec", year: "2024" },
      { label: "Jan-Jun", year: "2025" },
      { label: "Jun-Dec", year: "2025" },
    ],
  },
  now: {
    name: "IndiaLens",
    blurb:
      "An open-source MCP server for daily life in India. 19 tools for mandi prices, weather, air quality, gold rates and pincodes.",
    prompts: [
      "Where are tomatoes cheapest near Kochi today?",
      "Has onion got costlier this month in Kerala?",
      "Will it rain in Kozhikode tomorrow?",
      "Compare air quality in Kochi and Bengaluru.",
      "Price of a 10 g 22K gold chain with 12% making?",
    ],
    href: "https://github.com/shibilbasith/indialens-mcp",
  },
  // The box in the About bento. Up to 7 tools; list order = slot in the burst (0 top-left … 6 front-centre).
  toolbox: {
    label: "daily carry",
    title: "What's in the box",
    hint: "what's inside?",
    tools: [
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "TypeScript", icon: "typescript", tone: "pen" },
      { name: "Claude", icon: "claude" },
      { name: "Next.js", icon: "nextdotjs", tone: "ink" },
      { name: "React", icon: "react" },
      { name: "Docker", icon: "docker" },
      { name: "Node.js", icon: "nodedotjs", tone: "marker" },
    ] satisfies ToolboxItem[],
  },
};

/** Tile fill in the toolbox: "card" shows the logo in its brand colour, the rest use site tokens. */
export type ToolTone = "card" | "pen" | "ink" | "marker";
export type ToolboxItem = StackItem & { tone?: ToolTone };

export type ProjectLink = { label: string; href: string };
export type StackItem = { name: string; icon?: string | null };

export type Project = {
  slug: string;
  title: string;
  kind: string;
  summary: string;
  points: string[];
  stack: StackItem[];
  links?: ProjectLink[];
  tint: "card" | "pen" | "marker" | "paper";
  diagram: "agents" | "rag" | "mcp" | "exam" | "canvas" | "race";
};

export const projects: Project[] = [
  {
    slug: "ai-software-organisation",
    title: "AI Software Organisation",
    kind: "Multi-agent platform",
    summary:
      "A software company staffed by 12 AI agents, from CEO and architect to code reviewer, QA and DevOps, that takes a request all the way to a deployed build.",
    points: [
      "A staged delivery workflow: intake, budget approval, planning, architecture, development, review, QA, deployment and delivery.",
      "Model routing across Claude, Gemini, DeepSeek, Groq, OpenRouter and Cerebras. Cheap models first, escalation when review or QA fails or a provider goes down.",
      "Permission-based autonomy with human approval gates for sensitive actions and production deploys, budget limits and Docker-sandboxed commands.",
    ],
    stack: [
      { name: "Python", icon: "python" },
      { name: "React", icon: "react" },
      { name: "Docker", icon: "docker" },
      { name: "Claude", icon: "claude" },
      { name: "Gemini", icon: "googlegemini" },
    ],
    tint: "card",
    diagram: "agents",
  },
  {
    slug: "docchat",
    title: "DocChat",
    kind: "RAG over PDFs",
    summary:
      "Ask a question about any PDF and get an answer with page-level citations that jump straight to the highlighted source passage.",
    points: [
      "Hybrid retrieval: vector search on local BGE-small embeddings in pgvector, combined with keyword search.",
      "Claude writes the answer and streams it back while citing the exact pages it used.",
      "React, Vite, Tailwind, shadcn and react-pdf on the front end; FastAPI and PyMuPDF for document processing.",
    ],
    stack: [
      { name: "React", icon: "react" },
      { name: "TypeScript", icon: "typescript" },
      { name: "FastAPI", icon: "fastapi" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "pgvector", icon: null },
    ],
    links: [{ label: "Live demo", href: "https://docchat-ecly.onrender.com/" }],
    tint: "pen",
    diagram: "rag",
  },
  {
    slug: "colab-ai",
    title: "Colab AI",
    kind: "Real-time collaborative canvas",
    summary:
      "An infinite canvas where a revenue chart, a hand-drawn arrow and a sticky note are the same kind of object, edited live by everyone on the board.",
    points: [
      "Live cursors, presence, comment threads and viewer, commenter and editor roles that the server enforces, synced over WebSockets as element-level changes.",
      "The server holds each board in memory and saves it to PostgreSQL in the background, so late joiners get the board as it stands and dropped connections recover.",
      "An AI command bar turns prompts like \"chart Q1 vs Q2\" into canvas operations through Claude, with Stripe subscriptions for the Premium plan.",
    ],
    stack: [
      { name: "React", icon: "react" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Fastify", icon: "fastify" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "Claude", icon: "claude" },
    ],
    links: [{ label: "Live demo", href: "https://colab-ai-2112-ma19.onrender.com" }],
    tint: "card",
    diagram: "canvas",
  },
  {
    slug: "paper-racers",
    title: "Paper Racers",
    kind: "Multiplayer browser racing game",
    summary:
      "A miniature racing game for up to 8 friends in a browser tab, on toy islands seen from high above. Share a room link, click Ready and race.",
    points: [
      "Each car drives on its own player's machine. A Node WebSocket server runs the rooms and forwards every car 20 times a second; remote cars are drawn 120 ms behind, interpolated and eased so they never jump.",
      "Track, physics and room logic are shared by the client and the server, so when no server is reachable the same room runs in the browser for solo practice.",
      "Two islands, eight cars and every tree, road and texture generated in code with Three.js: no image or model assets. Arcade physics with drifting and mini-boosts.",
    ],
    stack: [
      { name: "TypeScript", icon: "typescript" },
      { name: "Three.js", icon: "threedotjs" },
      { name: "Node.js", icon: "nodedotjs" },
      { name: "WebSockets", icon: null },
      { name: "Vite", icon: "vite" },
    ],
    links: [{ label: "Play it", href: "https://paper-racers.onrender.com/" }],
    tint: "pen",
    diagram: "race",
  },
  {
    slug: "indialens",
    title: "IndiaLens MCP",
    kind: "Open-source MCP server",
    summary:
      "Lets Claude and other MCP clients answer everyday questions about India: mandi prices, weather, air quality, gold rates and pincodes.",
    points: [
      "19 tools over free public data from data.gov.in, Open-Meteo, CPCB, gold-api and India Post.",
      "Builds its own price history with scheduled ingestion and flags outlier prices with a median/MAD test instead of deleting them.",
      "Understands commodity names in English, Hindi, Malayalam and Tamil. Install with: uvx indialens-mcp",
    ],
    stack: [
      { name: "Python", icon: "python" },
      { name: "MCP", icon: "modelcontextprotocol" },
      { name: "SQLite", icon: "sqlite" },
      { name: "PyPI", icon: "pypi" },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/shibilbasith/indialens-mcp" },
      { label: "PyPI", href: "https://pypi.org/project/indialens-mcp/" },
      { label: "Hosted MCP endpoint", href: "https://indialens-mcp.onrender.com/mcp" },
    ],
    tint: "marker",
    diagram: "mcp",
  },
  {
    slug: "redteam-exam-portal",
    title: "RedTeam Exam Portal",
    kind: "Cybersecurity exams",
    summary:
      "A live examination portal for RedTeam Hacker Academy with MCQ rounds and hands-on hacking challenges in isolated lab machines.",
    points: [
      "Candidates download a VPN config, reach their own lab instance, investigate the target and submit captured flags.",
      "Go services provision AWS lab instances when an exam starts and terminate them when it ends.",
      "Built and shipped with the engineering team on React, Go and PostgreSQL.",
    ],
    stack: [
      { name: "Go", icon: "go" },
      { name: "React", icon: "react" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "AWS", icon: null },
    ],
    tint: "paper",
    diagram: "exam",
  },
];

export type Build = {
  title: string;
  category: "AI" | "Real-time" | "Commerce & Web3" | "Mobile & tools";
  blurb: string;
  tags: string[];
  href?: string;
};

export const buildCategories = ["All", "AI", "Real-time", "Commerce & Web3", "Mobile & tools"] as const;

export const moreBuilds: Build[] = [
  {
    title: "Coder AI",
    category: "AI",
    blurb: "Generates full Next.js projects from a prompt, with live previews and in-browser editing in E2B sandboxes.",
    tags: ["Next.js 15", "tRPC", "Inngest", "Prisma", "Clerk", "E2B"],
  },
  {
    title: "WhatsApp AI assistant for Desklog",
    category: "AI",
    blurb: "Answers CRM questions on WhatsApp, grounded in product knowledge through a RAG pipeline.",
    tags: ["Node.js", "WhatsApp Business API", "RAG"],
  },
  {
    title: "Real-time chat platform",
    category: "Real-time",
    blurb: "Event-driven messaging over Socket.IO, with REST APIs and MongoDB storage for users, conversations and history.",
    tags: ["React", "Express", "Socket.IO", "MongoDB"],
  },
  {
    title: "Live location tracker",
    category: "Real-time",
    blurb: "Streams position updates over WebSockets so every connected client sees movement as it happens.",
    tags: ["Socket.IO", "WebSockets", "React"],
  },
  {
    title: "Support ticket desk",
    category: "Real-time",
    blurb: "A role-based ticketing interface with live status updates for agents and customers.",
    tags: ["React", "Node.js", "Socket.IO"],
  },
  {
    title: "Shopify sync",
    category: "Commerce & Web3",
    blurb: "Keeps an app in sync with a Shopify store: purchases and new products arrive through webhooks and the GraphQL Admin API.",
    tags: ["Node.js", "Shopify API", "Webhooks"],
  },
  {
    title: "Payment integrations",
    category: "Commerce & Web3",
    blurb: "Production checkouts with Stripe, PayPal and Paymob, including webhooks for payment status.",
    tags: ["Stripe", "PayPal", "Paymob"],
  },
  {
    title: "Wallet connect and NFT pages",
    category: "Commerce & Web3",
    blurb: "A decentralized wallet experience with MetaMask and WalletConnect, plus NFT landing pages.",
    tags: ["Web3.js", "Wagmi", "MetaMask", "WalletConnect"],
  },
  {
    title: "Fast-food ordering app",
    category: "Mobile & tools",
    blurb: "A React Native prototype with navigation, authentication and app state, built with the R&D team.",
    tags: ["React Native", "Expo"],
  },
  {
    title: "Infinite UI",
    category: "Mobile & tools",
    blurb: "A typed, accessible React component library, published on npm as infinite-ui-library.",
    tags: ["React", "TypeScript", "CSS Modules", "npm"],
    href: "https://www.npmjs.com/package/infinite-ui-library",
  },
  {
    title: "Security checklist automation",
    category: "Mobile & tools",
    blurb: "Python automation for security checklists, with its runtime packaged in Docker so it runs the same everywhere.",
    tags: ["Python", "Docker"],
  },
  {
    title: "Learning Management System",
    category: "Mobile & tools",
    blurb: "An internal LMS explored and built as part of the IOSS R&D team.",
    tags: ["R&D"],
  },
];

export const experience = {
  role: "Software Engineer / Full-Stack Developer",
  company: "Infinite Open Source Solutions LLP",
  short: "IOSS",
  place: "Calicut, Kerala",
  start: "Mar 2023",
  points: [
    {
      title: "Architecture & product features",
      body: "Design application architecture and ship production features end to end, from data model to UI.",
      tags: ["React", "Next.js", "Node.js", "Express", "TypeScript"],
    },
    {
      title: "Technical calls & production deploys",
      body: "Make the technical and infrastructure calls, and run production deployments across frontend, backend and cloud.",
      tags: ["Frontend", "Backend", "Cloud"],
    },
    {
      title: "Payments & Web3 wallets",
      body: "Integrate card and online payments, and connect Web3 wallets for on-chain flows.",
      tags: ["Stripe", "PayPal", "Paymob", "MetaMask", "WalletConnect", "Wagmi"],
    },
    {
      title: "Real-time features",
      body: "Chat, live location tracking, ticketing and live status updates that stay in sync as things happen.",
      tags: ["Socket.IO", "WebSockets"],
    },
    {
      title: "Cloud & infrastructure",
      body: "Deploy and run apps on AWS (EC2, S3, CloudFront, ELB, RDS, SSM) behind Nginx, in Docker-based environments.",
      tags: ["AWS", "Nginx", "Docker"],
    },
    {
      title: "AI inside the product",
      body: "Bring LLM APIs, RAG pipelines and AI workflows into products, together with the design and engineering teams.",
      tags: ["LLM APIs", "RAG", "AI workflows"],
    },
  ],
  rnd: [
    {
      title: "Prototyping new ideas",
      body: "Explore and prototype internal products, automation tools and new ideas with the R&D team.",
      tags: ["Prototypes", "Automation"],
    },
    {
      title: "An LMS and a fast-food app",
      body: "Worked on a Learning Management System and a React Native / Expo fast-food ordering app.",
      tags: ["React Native", "Expo"],
    },
    {
      title: "Security checklist automation",
      body: "Built Python security-checklist automation and packaged its environment with Docker.",
      tags: ["Python", "Docker"],
    },
  ],
};

export type StackGroup = { title: string; items: StackItem[]; featured?: boolean };

export const stackGroups: StackGroup[] = [
  {
    title: "AI & agents",
    featured: true,
    items: [
      { name: "Anthropic", icon: "anthropic" },
      { name: "OpenAI API", icon: null },
      { name: "MCP servers", icon: "modelcontextprotocol" },
      { name: "RAG" },
      { name: "Embeddings" },
      { name: "Tool calling" },
      { name: "Multi-agent systems" },
      { name: "Autonomous agents" },
      { name: "Workflow orchestration" },
    ],
  },
  {
    title: "Frontend",
    items: [
      { name: "React", icon: "react" },
      { name: "Next.js", icon: "nextdotjs" },
      { name: "React Native", icon: "react" },
      { name: "Expo", icon: "expo" },
      { name: "TypeScript", icon: "typescript" },
      { name: "JavaScript", icon: "javascript" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "Redux", icon: "redux" },
      { name: "Zustand" },
      { name: "TanStack Query", icon: "reactquery" },
      { name: "GSAP", icon: "gsap" },
      { name: "HTML & CSS", icon: "html5" },
    ],
  },
  {
    title: "Backend",
    items: [
      { name: "Node.js", icon: "nodedotjs" },
      { name: "Express", icon: "express" },
      { name: "Go", icon: "go" },
      { name: "Python", icon: "python" },
      { name: "FastAPI", icon: "fastapi" },
      { name: "tRPC", icon: "trpc" },
      { name: "Socket.IO", icon: "socketdotio" },
      { name: "WebSockets" },
      { name: "REST APIs" },
    ],
  },
  {
    title: "Data",
    items: [
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "MySQL", icon: "mysql" },
      { name: "MongoDB", icon: "mongodb" },
      { name: "Prisma", icon: "prisma" },
      { name: "Mongoose", icon: "mongoose" },
      { name: "Sequelize", icon: "sequelize" },
      { name: "pgvector" },
      { name: "Vector databases" },
    ],
  },
  {
    title: "Cloud & DevOps",
    items: [
      { name: "AWS: EC2, S3, CloudFront, Route 53, RDS, ELB, SSM" },
      { name: "Docker", icon: "docker" },
      { name: "Docker Compose & Swarm" },
      { name: "Linux", icon: "linux" },
      { name: "Nginx", icon: "nginx" },
      { name: "CI/CD", icon: "githubactions" },
      { name: "Git", icon: "git" },
    ],
  },
  {
    title: "Integrations & Web3",
    items: [
      { name: "Shopify API", icon: "shopify" },
      { name: "Webhooks" },
      { name: "Stripe", icon: "stripe" },
      { name: "PayPal", icon: "paypal" },
      { name: "Paymob" },
      { name: "WhatsApp Business API", icon: "whatsapp" },
      { name: "Web3.js", icon: "web3dotjs" },
      { name: "MetaMask" },
      { name: "WalletConnect", icon: "walletconnect" },
      { name: "Wagmi" },
    ],
  },
  {
    title: "How I work with AI",
    items: [
      { name: "Claude Code", icon: "claude" },
      { name: "Prompt engineering" },
      { name: "Code generation" },
      { name: "AI-assisted debugging" },
      { name: "AI-assisted docs" },
    ],
  },
];

/** Logos for the single marquee on the page. */
export const marqueeLogos = [
  "react",
  "nextdotjs",
  "typescript",
  "nodedotjs",
  "go",
  "python",
  "fastapi",
  "postgresql",
  "mongodb",
  "docker",
  "nginx",
  "claude",
  "anthropic",
  "modelcontextprotocol",
  "socketdotio",
  "tailwindcss",
  "prisma",
  "redux",
  "reactquery",
  "stripe",
  "shopify",
  "web3dotjs",
  "expo",
  "linux",
  "git",
];

export const nav = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
];
