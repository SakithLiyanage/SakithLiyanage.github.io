// Architecture maps for the case study pages. Each inner array is one stage of the
// system, left to right. A node is [id, name, what it does]; an edge is [from, to].
export const DIAGRAMS = {
  solvance: {
    stages: [
      [['web', 'React + Vite', 'Web portal'], ['app', 'Android (Java)', 'Mobile app with QR check-in']],
      [['api', 'ASP.NET Core', 'REST API']],
      [['db', 'MongoDB', 'Stations, slots, bookings']],
    ],
    extra: [['maps', 'Google Maps SDK', 'Station explorer', 1]],
    edges: [['web', 'api'], ['app', 'api'], ['api', 'db'], ['app', 'maps']],
  },
  heart: {
    stages: [
      [['test', 'Mobile app', 'Under human and environmental stress']],
      [['py', 'Python pipeline', 'Runs the analysis']],
      [['vlm', 'Qwen2-VL', 'Finds GUI defects'], ['bert', 'Sentence-BERT', 'Heals broken locators']],
      [['ui', 'React workbench', 'Three.js and Recharts']],
    ],
    edges: [['test', 'py'], ['py', 'vlm'], ['py', 'bert'], ['vlm', 'ui'], ['bert', 'ui']],
  },
  'bizpilot-ai': {
    stages: [
      [['wa', 'WhatsApp', 'Through WaAPI'], ['web', 'React workspace', 'Shadcn UI'], ['app', 'Flutter app', 'Mobile companion']],
      [['api', 'Node.js + Express', 'TypeScript API']],
      [['llm', 'Groq Llama 3', 'Answers customers'], ['ocr', 'Tesseract.js', 'Reads invoices'], ['db', 'PostgreSQL', 'Through Prisma']],
    ],
    edges: [['wa', 'api'], ['web', 'api'], ['app', 'api'], ['api', 'llm'], ['api', 'ocr'], ['api', 'db']],
  },
  synapsecare: {
    stages: [
      [['req', 'REST request', 'Healthcare workflows']],
      [['svc', 'Spring Boot', 'Microservices']],
      [['mq', 'RabbitMQ', 'Event queue'], ['db', 'PostgreSQL 15', 'One per service']],
      [['note', 'Notifications', 'Sent asynchronously']],
    ],
    edges: [['req', 'svc'], ['svc', 'mq'], ['svc', 'db'], ['mq', 'note']],
  },
  'buildmart-secure': {
    stages: [
      [['web', 'React', 'Marketplace'], ['auth', 'Google OAuth 2.0', 'OIDC sign-in']],
      [['csp', 'Helmet / CSP', 'Strict headers'], ['san', 'Sanitising', 'Schema checks'], ['rbac', 'Access checks', 'RBAC and IDOR']],
      [['api', 'Node.js + Express', 'Auctions, jobs, bids']],
      [['db', 'MongoDB', 'Data store']],
    ],
    edges: [['web', 'csp'], ['web', 'san'], ['auth', 'rbac'], ['csp', 'api'], ['san', 'api'], ['rbac', 'api'], ['api', 'db']],
  },
  trustfund: {
    stages: [
      [['web', 'React + Vite', 'Donor interface']],
      [['map', 'Mapbox', 'Campaign locations'], ['api', 'Express v5', 'Trust score and API']],
      [['ai', 'Google Gemini', 'Matches donors'], ['pay', 'PayHere', 'Payments'], ['db', 'MongoDB', 'Data store']],
    ],
    edges: [['web', 'map'], ['web', 'api'], ['api', 'ai'], ['api', 'pay'], ['api', 'db']],
  },
  novapos: {
    stages: [
      [['scan', 'Barcode scan', 'In the browser']],
      [['pos', 'React 18 + Vite', 'Checkout screen']],
      [['api', 'Node.js + Express', 'Runs in Docker']],
      [['db', 'MongoDB', 'Sales and products']],
    ],
    edges: [['scan', 'pos'], ['pos', 'api'], ['api', 'db']],
  },
  biznest: {
    stages: [
      [['ui', 'Flutter screens', 'Plans, models, KPIs']],
      [['state', 'Provider', 'App state']],
      [['ai', 'OpenRouter', 'Business planning AI']],
    ],
    edges: [['ui', 'state'], ['state', 'ai']],
  },
};
