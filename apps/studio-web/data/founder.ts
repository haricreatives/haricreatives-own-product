export const founder = {
  name: "Manikandan Durairaj",
  alias: "Hari",
  role: "Full-stack developer & founder of HARI CREATIVES",
  location: "India · Working with clients worldwide",
  email: "haridurai1234@gmail.com",
  linkedin: "https://www.linkedin.com/in/manikandan-durairaj-281b1b180/",
  github: "https://github.com/Manikandan-code-source",
} as const;

export const bio = [
  "I'm a results-driven full-stack developer with 3+ years designing, building and deploying scalable web applications for US-based clients and enterprise platforms.",
  "I work across the stack — React.js, Node.js, Angular.js, MongoDB, PostgreSQL and AWS — in Agile teams, owning delivery end-to-end from system design to production deployment.",
  "I lead cross-functional teams and mentor junior developers, building secure REST APIs and high-performance interfaces. HARI CREATIVES is how I bring that craft to businesses directly — you work with me from the first conversation through launch.",
] as const;

export const quickStats = [
  { value: "3+", label: "Years experience" },
  { value: "4", label: "Companies" },
  { value: "2", label: "US clients shipped" },
] as const;

export const skillGroups = [
  { title: "Frontend", items: ["React.js", "Next.js", "Angular.js", "TypeScript", "Tailwind CSS", "Redux", "GSAP"] },
  { title: "Backend & Security", items: ["Node.js", "Express.js", "GraphQL", "REST APIs", "JWT", "OAuth 2.0", "RBAC"] },
  { title: "Databases", items: ["MongoDB", "PostgreSQL", "SQL"] },
  { title: "Cloud & DevOps", items: ["AWS", "Docker", "Jenkins", "Kubernetes", "CI/CD"] },
] as const;

export const experience = [
  {
    role: "Full-Stack Developer (Lead)",
    company: "Dvilite",
    location: "Bangalore, India",
    period: "Apr 2026 – Jun 2026",
    points: [
      "Led a team of 4 React.js / Node.js developers and delivered the Konnectly platform 2 weeks early.",
      "Mentored 3 junior developers and reduced the team's bug rate by 35%.",
      "Owned Konnectly CRM delivery on AWS, cutting manual business-operations effort by 50%.",
    ],
  },
  {
    role: "Junior Software Developer",
    company: "Angler Technologies",
    location: "Coimbatore, India",
    period: "Jan 2025 – Feb 2026",
    points: [
      "Built the IMS-QMS Audit module for KSB India, cutting manual audit effort by 40%.",
      "Built an RBAC user-management system with 5+ permission levels.",
      "Ran production AWS infrastructure at 99.9% uptime over 13 months.",
    ],
  },
  {
    role: "Junior Software Developer",
    company: "Toverto Solutions",
    location: "Coimbatore, India",
    period: "Jul 2023 – Sep 2024",
    points: [
      "Shipped full-stack features for 2 US clients (Cotton Foundation, Landry's Select Club) with React.js and Angular.js.",
      "Integrated 5+ third-party APIs for loyalty programs, cutting integration time by 25%.",
      "Implemented OAuth 2.0 and encryption with zero security incidents post-launch.",
    ],
  },
  {
    role: "Web Developer Intern",
    company: "DotWorld Technologies",
    location: "Coimbatore, India",
    period: "Mar 2023 – Jun 2023",
    points: [
      "Built responsive interfaces with HTML5, CSS3 and JavaScript and resolved 20+ bugs.",
    ],
  },
] as const;

export const caseStudies = [
  {
    name: "Konnectly CRM",
    tagline: "AI-powered CRM & business communication platform",
    stack: ["React.js", "Node.js", "MongoDB", "AWS"],
    points: [
      "CRM with bulk WhatsApp and email messaging.",
      "AI employee system for customer service — manual effort down 50%.",
      "Audience segmentation with automated follow-up and invoice workflows.",
      "Scaled to 100+ business users at launch.",
    ],
  },
  {
    name: "KSB India Audit",
    tagline: "Enterprise quality-management system",
    stack: ["React.js", "Express.js", "MongoDB", "AWS"],
    points: [
      "Configurable dynamic checklists — audit reporting time down 40%.",
      "Zero-code admin configuration modules.",
      "RBAC with 5+ permission levels, regulatory compliance and traceability.",
    ],
  },
  {
    name: "Landry's Club",
    tagline: "Loyalty platform (USA)",
    stack: ["Angular.js", "AWS", "OAuth 2.0"],
    points: [
      "Integrated 5+ third-party APIs for loyalty points and rewards.",
      "UI/UX flow redesign that reduced task-completion time.",
      "OAuth 2.0 security with zero security incidents post-launch.",
    ],
  },
] as const;

export const education = [
  {
    title: "B.E., Computer Science & Engineering",
    org: "Karpagam College of Engineering",
    period: "2017 – 2021",
    note: "CGPA 7.1",
  },
  {
    title: "Full-Stack Web Development Bootcamp",
    org: "Udemy",
    period: "2024",
    note: "",
  },
] as const;
