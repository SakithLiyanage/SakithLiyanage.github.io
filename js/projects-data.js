export const CASE_STUDIES = {
  'solvance': {
    slug: 'solvance',
    title: 'Solvance — Smart Solar Microgrid Trading System',
    category: 'Enterprise Web, Mobile & Clean Energy',
    role: 'Group Leader & Full-Stack Engineer',
    image: '../img/opt/solvance.webp',
    summary: 'Enterprise energy trading ecosystem featuring an ASP.NET Core backend API, React + Vite web portal, and native Android Google Maps station explorer with hourly slot reservations and QR verification.',
    problem: 'Distributed solar microgrid owners and EV/energy consumers lacked a unified real-time platform to discover nearby charging or energy stations, reserve hourly capacity slots, and verify sessions securely on-site.',
    solution: 'Architected a multi-client energy trading ecosystem combining a central C# ASP.NET Core REST API, a responsive React + Vite operations portal, and a native Android mobile client with Google Maps station discovery and QR check-in.',
    architecture: 'Three-tier service architecture: ASP.NET Core (.NET 8) backend API communicating with MongoDB for station, slot, and booking persistence; React + Vite SPA for administrative and consumer dashboards; Native Android (Java) app integrated with Google Maps SDK and QR verification.',
    stack: ['C# ASP.NET Core', 'React', 'Vite', 'Android (Java)', 'MongoDB', 'Google Maps SDK', 'QR Verification'],
    responsibilities: [
      'Led team architecture planning, repository structure, and sprint coordination.',
      'Engineered core ASP.NET Core REST APIs and MongoDB data models.',
      'Built responsive React + Vite web portal workflows and booking state management.',
      'Integrated Google Maps station explorer and QR verification flows.'
    ],
    keyFeatures: [
      'Interactive Google Maps solar microgrid station explorer',
      'Hourly energy slot reservation and availability scheduling',
      'On-site QR code session verification',
      'Role-based web management portal and Android companion app'
    ],
    github: 'https://github.com/SakithLiyanage/Solvance-Smart-SolarMicrogrid-Trading-System',
    demo: 'https://youtu.be/ESs88kLkrvk',
    demoLabel: 'Watch Demo Video'
  },
  'heart': {
    slug: 'heart',
    title: 'HEART (J26-SE-334) — Mobile Robustness Testing Framework',
    category: 'Final-Year Research · AI & Mobile QA',
    role: 'Research Engineer & Full-Stack Developer',
    image: '../img/opt/heart-ui.webp',
    summary: 'Final-year research platform (J26-SE-334) detecting non-crash mobile GUI defects under environmental and human stress using on-device quantized Vision-Language Models (Qwen2-VL) and Sentence-BERT self-healing locators.',
    problem: 'Traditional automated mobile testing catches hard crashes well but frequently misses non-crash visual/GUI defects caused by real-world environmental and human interaction stress, while brittle UI locators break across layout changes.',
    solution: 'Designed HEART (Human Behavior-Aware Robustness Testing), combining quantized on-device Vision-Language Models (Qwen2-VL) for semantic GUI defect detection with Sentence-BERT self-healing element locators and an interactive 3D/analytics web dashboard.',
    architecture: 'Python AI inference pipeline (Qwen2-VL + Sentence-BERT) coupled with an interactive React 18 + Vite web workbench featuring Three.js visualizations and Recharts telemetry dashboards.',
    stack: ['React 18', 'Vite', 'Three.js', 'Recharts', 'Python', 'Qwen2-VL', 'Sentence-BERT'],
    responsibilities: [
      'Designed and built the interactive research web workbench with React 18, Three.js, and Recharts.',
      'Collaborated on VLM-based non-crash GUI defect evaluation workflows.',
      'Deployed live interactive prototype on Vercel for academic review.'
    ],
    keyFeatures: [
      'Non-crash mobile GUI defect detection under human/environmental stress',
      'Quantized on-device Vision-Language Model (Qwen2-VL) analysis',
      'Sentence-BERT semantic self-healing UI locators',
      'Interactive test analytics and visual inspection dashboard'
    ],
    github: 'https://github.com/SakithLiyanage/J26-SE-334',
    demo: 'https://heart-sand.vercel.app',
    demoLabel: 'Open Live Prototype'
  },
  'bizpilot-ai': {
    slug: 'bizpilot-ai',
    title: 'BizPilot AI — SME Business Operating System',
    category: 'AI Platform · Full-Stack Monorepo & Mobile',
    role: 'Full-Stack & AI Systems Engineer',
    image: '../img/bizpilot-poster.png',
    summary: 'Multi-platform AI business OS automating WhatsApp customer interactions (Groq Llama 3 + WaAPI), inventory, dynamic PDF quotations, Tesseract.js OCR invoice parsing, and a Flutter companion app.',
    problem: 'Small and medium enterprises spend hours manually answering repetitive WhatsApp inquiries, typing supplier invoices into spreadsheets, and generating customer quotations across disconnected tools.',
    solution: 'Built a unified TypeScript monorepo connecting an automated WhatsApp AI agent (Groq Llama 3 + WaAPI), OCR invoice extraction (Tesseract.js), real-time inventory management, dynamic PDF quotation generation, and a Flutter mobile companion.',
    architecture: 'TypeScript monorepo with Node.js + Express backend, Prisma ORM + PostgreSQL relational database, React + Shadcn UI web workspace, Flutter mobile client, Groq Llama 3 LLM pipeline, WaAPI webhook bridge, and Tesseract.js OCR engine.',
    stack: ['TypeScript', 'Node.js', 'Express', 'Prisma', 'PostgreSQL', 'React', 'Shadcn UI', 'Flutter', 'Groq AI (Llama 3)', 'Tesseract.js OCR'],
    responsibilities: [
      'Architected end-to-end TypeScript monorepo and PostgreSQL/Prisma schema.',
      'Integrated Groq Llama 3 + WaAPI for automated WhatsApp customer workflows.',
      'Implemented Tesseract.js OCR invoice parsing and dynamic PDF quotation engine.',
      'Developed Flutter mobile companion features for on-the-go operations.'
    ],
    keyFeatures: [
      'Automated WhatsApp AI sales & support assistant (Groq Llama 3)',
      'Tesseract.js OCR invoice scanning and structured extraction',
      'Real-time inventory control and dynamic PDF quotation generator',
      'Unified React + Shadcn UI web dashboard and Flutter mobile app'
    ],
    github: 'https://github.com/SakithLiyanage/BizPilot-Project',
    demo: '',
    demoLabel: ''
  },
  'synapsecare': {
    slug: 'synapsecare',
    title: 'SynapseCare — Cloud-Native Healthcare Platform',
    category: 'Cloud-Native Microservices & Backend',
    role: 'Microservices & Backend Engineer',
    image: '../img/opt/synapsecare.webp',
    summary: 'Cloud-native healthcare platform with microservices architecture, secure patient medical record management, and asynchronous event notifications.',
    problem: 'Monolithic clinic and hospital systems struggle to scale independently across patient records, appointment workflows, and real-time notification services while maintaining strict reliability.',
    solution: 'Engineered a containerized Java Spring Boot microservices platform backed by PostgreSQL 15 and RabbitMQ event messaging, orchestrated with Docker and Kubernetes.',
    architecture: 'Decoupled Java Spring Boot microservices communicating asynchronously over RabbitMQ message queues, each with isolated PostgreSQL 15 persistence, packaged in Docker containers with Kubernetes deployment manifests.',
    stack: ['Java Spring Boot', 'PostgreSQL 15', 'RabbitMQ', 'Docker', 'Kubernetes', 'REST APIs'],
    responsibilities: [
      'Designed Spring Boot microservice boundaries and REST API contracts.',
      'Implemented asynchronous event-driven notifications using RabbitMQ.',
      'Configured PostgreSQL 15 schemas, Dockerfiles, and Kubernetes manifests.'
    ],
    keyFeatures: [
      'Independent Spring Boot microservices for healthcare workflows',
      'Secure patient medical record management',
      'Asynchronous RabbitMQ event-driven notification pipeline',
      'Docker & Kubernetes cloud-native container orchestration'
    ],
    github: 'https://github.com/SakithLiyanage/SynapseCare-Cloud-Native-Healthcare-Platform',
    demo: '',
    demoLabel: ''
  },
  'buildmart-secure': {
    slug: 'buildmart-secure',
    title: 'BuildMart & BuildMart Secure — Hardened Construction Marketplace',
    category: 'Application Security & Full-Stack Web',
    role: 'Full-Stack & Security Remediation Engineer',
    image: '../img/opt/buildmart.webp',
    summary: 'Scalable MERN auction and procurement platform for the construction industry, hardened in BuildMart-Secure by remediating 25 distinct CWE vulnerabilities and adding Google OAuth 2.0 / OIDC.',
    problem: 'Procurement and auction marketplaces handle sensitive bid, user, and payment workflows where common web vulnerabilities (NoSQL injection, IDOR, mass assignment, stored XSS) pose severe operational risks.',
    solution: 'Built the full-stack MERN construction marketplace and systematically audited and hardened it in BuildMart-Secure by remediating 25 distinct CWE classes, enforcing strict Helmet/CSP headers, and integrating Google OAuth 2.0 / OIDC.',
    architecture: 'React + Tailwind CSS frontend paired with a hardened Node.js + Express + MongoDB backend implementing schema sanitization, RBAC/IDOR checks, Content Security Policy headers, and OAuth 2.0 / OIDC authentication.',
    stack: ['MongoDB', 'Express', 'React', 'Tailwind CSS', 'Google OAuth 2.0 / OIDC', 'Helmet / CSP', 'OWASP / CWE Remediation'],
    responsibilities: [
      'Built core auction, job management, and procurement marketplace workflows.',
      'Conducted systematic security audit and patched 25 distinct CWE vulnerabilities.',
      'Implemented Google OAuth 2.0 / OIDC login, input sanitization, and CSP hardening.'
    ],
    keyFeatures: [
      '25 distinct CWE security remediations (NoSQLi, IDOR, mass assignment, stored XSS)',
      'Google OAuth 2.0 / OIDC authentication and strict Helmet/CSP policy',
      'Real-time construction procurement & auction management',
      'Deployed production demo on Vercel'
    ],
    github: 'https://github.com/SakithLiyanage/BuildMart-Secure',
    demo: 'https://buildmart-system.vercel.app/',
    demoLabel: 'Open Live Site'
  },
  'trustfund': {
    slug: 'trustfund',
    title: 'TrustFund — NGO Donation & Transparency Tracker',
    category: 'Full-Stack Web & AI Matching',
    role: 'Full Stack Lead',
    image: '../img/opt/trustfund.webp',
    summary: 'Full-stack transparency platform featuring donation verification, charity trust score algorithm, and AI donor affinity matching powered by Google Gemini.',
    problem: 'Donors often hesitate to contribute to charitable campaigns due to limited visibility into fund allocation and difficulty discovering verified causes aligned with their priorities.',
    solution: 'Developed TrustFund with structured donation verification, an automated charity trust score algorithm, Mapbox geographic campaign visualization, PayHere payments, and Google Gemini donor-cause affinity matching.',
    architecture: 'React + Vite + Tailwind CSS frontend connected to a Node.js (Express v5) + MongoDB backend integrating Google Gemini AI, Mapbox GL geospatial views, and PayHere payment gateway.',
    stack: ['React', 'Vite', 'Tailwind CSS', 'Node.js (Express v5)', 'MongoDB', 'Mapbox', 'PayHere', 'Google Gemini AI'],
    responsibilities: [
      'Led full-stack engineering across frontend UI and Express v5 API.',
      'Implemented charity trust scoring logic and donation verification flows.',
      'Integrated Google Gemini AI matching, Mapbox views, and PayHere checkout.'
    ],
    keyFeatures: [
      'Automated charity trust score and donation verification',
      'Google Gemini AI donor affinity matching',
      'Interactive Mapbox campaign locations and PayHere integration'
    ],
    github: 'https://github.com/SakithLiyanage/NGO-donation-tracker',
    demo: '',
    demoLabel: ''
  },
  'novapos': {
    slug: 'novapos',
    title: 'NovaPOS — AI-Powered Point of Sale System',
    category: 'Full-Stack Retail & Conversational AI',
    role: 'Full Stack Developer',
    image: '../img/opt/novapos.webp',
    summary: 'Smart retail POS application with real-time barcode scanning, conversational AI assistant, intelligent product recommendations, and live sales analytics.',
    problem: 'Conventional retail POS interfaces require slow manual lookups and offer little real-time insight for cashiers or store managers during peak checkout hours.',
    solution: 'Created NovaPOS with browser-based real-time barcode scanning, an embedded conversational AI assistant, automated product recommendations, and live sales analytics packaged with Docker.',
    architecture: 'React 18 + Vite + Tailwind CSS POS frontend backed by Node.js, Express, and MongoDB inside Docker containers.',
    stack: ['React 18', 'Vite', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB', 'Docker'],
    responsibilities: [
      'Engineered fast checkout UI with real-time barcode scanning.',
      'Built conversational AI assistant and product recommendation logic.',
      'Implemented live sales analytics dashboard and Dockerized deployment.'
    ],
    keyFeatures: [
      'Real-time barcode scanning checkout workflow',
      'Conversational AI assistant and smart product recommendations',
      'Live retail sales analytics and containerized deployment'
    ],
    github: 'https://github.com/SakithLiyanage/NovaPOS_POS_System',
    demo: '',
    demoLabel: ''
  },
  'biznest': {
    slug: 'biznest',
    title: 'BizNest — Entrepreneurial Toolkit Mobile App',
    category: 'Cross-Platform Mobile & AI',
    role: 'Mobile Engineer & UI Designer',
    image: '../img/opt/biznest.webp',
    summary: 'Comprehensive mobile toolkit empowering entrepreneurs with AI business planning, financial modeling, and KPI tracking.',
    problem: 'Early-stage founders often lack accessible mobile tools to structure business plans, run financial projections, and track core KPIs without complex desktop spreadsheets.',
    solution: 'Built BizNest in Flutter (Dart) using Provider state management and OpenRouter AI integration for guided business planning, financial modeling, and KPI dashboards.',
    architecture: 'Flutter cross-platform mobile client structured with Provider state management communicating with OpenRouter LLM APIs.',
    stack: ['Flutter', 'Dart', 'OpenRouter API', 'Provider', 'Mobile UI/UX'],
    responsibilities: [
      'Designed mobile UI/UX and implemented responsive Flutter screens.',
      'Integrated OpenRouter AI business planning assistant.',
      'Built financial modeling calculators and KPI tracking modules.'
    ],
    keyFeatures: [
      'AI-assisted startup business plan generator',
      'Interactive financial modeling and KPI tracking',
      'Clean cross-platform Flutter interface'
    ],
    github: 'https://github.com/SakithLiyanage/BizNest-Entrepreneurial-Toolkit-Mobile-App',
    demo: '',
    demoLabel: ''
  }
};
