// ============================================================
//  EDIT ME — everything the terminal says about you lives here.
// ============================================================
window.PROFILE = {
  name: "Patrick Quijano",
  user: "patrick",          // shown in the prompt: patrick@portfolio:~$
  host: "portfolio",
  role: "Senior Full-Stack Software Developer @ RBC",
  location: "Ontario, Canada 🇨🇦",

  // Big ASCII banner shown on boot (generate new ones at patorjk.com/software/taag, font "ANSI Shadow")
  banner: [
    "██████╗  █████╗ ████████╗██████╗ ██╗ ██████╗██╗  ██╗",
    "██╔══██╗██╔══██╗╚══██╔══╝██╔══██╗██║██╔════╝██║ ██╔╝",
    "██████╔╝███████║   ██║   ██████╔╝██║██║     █████╔╝ ",
    "██╔═══╝ ██╔══██║   ██║   ██╔══██╗██║██║     ██╔═██╗ ",
    "██║     ██║  ██║   ██║   ██║  ██║██║╚██████╗██║  ██╗",
    "╚═╝     ╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝╚═╝ ╚═════╝╚═╝  ╚═╝",
  ],

  about: [
    "Hey, I'm Patrick 👋 I'm a Senior Full-Stack Software Developer at RBC.",
    "I graduated from the University of Guelph with a Bachelor of Computing in Computer Science (Co-op) and a 4.0 GPA. Through co-op I worked at NCR, System 1 and Magnet Forensics, on everything from banking platforms and check deposits to ad-management tools, CI/CD pipelines and digital forensics software.",
    "I enjoy the whole stack: polished Angular/TypeScript frontends, solid APIs in NestJS, Java and .NET, and the tooling and automation that help teams ship faster.",
  ],

  // level is 0–100. A group with `tags` instead of `items` shows as chips.
  skills: [
    { group: "Languages", items: [
      { name: "TypeScript", level: 92 },
      { name: "JavaScript", level: 92 },
      { name: "Java",       level: 88 },
      { name: "C#",         level: 85 },
      { name: "HTML/CSS",   level: 88 },
      { name: "Python",     level: 82 },
      { name: "SQL",        level: 80 },
      { name: "C",          level: 75 },
    ]},
    { group: "Frameworks & Libraries", items: [
      { name: "Angular",    level: 92 },
      { name: "NestJS",     level: 88 },
      { name: "Node/Express", level: 85 },
      { name: ".NET",       level: 78 },
      { name: "Spring Boot", level: 75 },
      { name: "React",      level: 70 },
    ]},
    { group: "Tools", tags: [
      "Nx", "Git", "GitHub Actions", "GitLab", "Linux", "MongoDB", "MySQL", "SQLite",
      "Hibernate", "JUnit", "Maven", "Tomcat", "Heroku", "Netlify", "Jira", "Figma", "VSCode", "Eclipse",
    ]},
  ],

  projects: [
    {
      name: "Image Toolkit",
      desc: "A full-stack image processing toolkit with a Python desktop GUI (Tkinter) and an Angular web frontend backed by FastAPI. It has 20+ operations, including geometric transforms, histogram equalization, power-law mappings and convolution filtering with custom user-defined kernels, all with real-time previews in the browser.",
      tech: ["Python", "FastAPI", "Angular", "NumPy", "PIL", "Tkinter"],
      link: "https://github.com/PatrickRQuijano",
    },
    {
      name: "terminal-portfolio",
      desc: "This website! An interactive terminal with a CRT boot sequence, glitch effects, themes, autocomplete and a matrix mode.",
      tech: ["HTML", "CSS", "JavaScript"],
      link: "https://github.com/PatrickRQuijano/terminal-portfolio",
    },
  ],

  experience: [
    { title: "Senior Full-Stack Software Developer", org: "RBC", when: "Feb 2026 – Present",
      points: ["Building full-stack software at Royal Bank of Canada."] },
    { title: "Software Developer", org: "Magnet Forensics", when: "May 2024 – Aug 2024",
      points: [
        "Supported AXIOM product development on the mobile artifacts team using C#, .NET and SQLite.",
        "Enhanced data extraction and recovery from iOS/Android devices (messages, images, attachments) for digital investigations.",
        "Improved WeChat and Snapchat support: worked with Protobuf and fixed byte-level data processing issues for more accurate extraction.",
      ] },
    { title: "Jr. Full-Stack Developer", org: "System 1", when: "Jan 2024 – Apr 2024",
      points: [
        "Built a CI/CD pipeline with GitHub Actions for multiple projects in an Nx monorepo, cutting redundant code by over 70%.",
        "Created custom extensions for complex requirements, giving a cleaner and more scalable pipeline.",
      ] },
    { title: "Jr. Full-Stack Developer", org: "System 1", when: "May 2023 – Aug 2023",
      points: [
        "Developed a client-facing advertising management tool with Angular, TypeScript, NestJS, C# and .NET, serving hundreds of partners.",
        "Wrote custom Nx generators for code generation and project scaffolding, increasing development efficiency by 50%.",
      ] },
    { title: "Software Developer (Full-Stack)", org: "NCR Corporation", when: "Sep 2022 – Dec 2022",
      points: [
        "Built features and RESTful APIs in Java, HTML, CSS and JavaScript for a large-scale remote check deposit application.",
        "Improved runtime performance by 20% by tracking down complex bugs and optimizing database operations.",
      ] },
    { title: "Software Developer (Backend)", org: "NCR Corporation", when: "May 2022 – Sep 2022",
      points: [
        "Java backend developer on the Channel Services Platform team, supporting cross-channel banking with Spring Boot.",
        "Shipped features used by 100+ bank branches.",
      ] },
  ],

  education: [
    {
      school: "University of Guelph",
      degree: "Bachelor of Computing, Computer Science (Co-op)",
      when: "2020 – 2025",
      gpa: "4.0 (90% overall)",
      notes: [
        "Dean's Honours List, 2020 – 2025",
        "$3,500 Entrance Scholarship (2020)",
        "Guelph Coding Club: hackathons & coding challenges",
      ],
    },
  ],

  contact: {
    email:    "patrickquijano147@gmail.com",
    github:   "https://github.com/PatrickRQuijano",
    linkedin: "",   // add your full LinkedIn URL here, e.g. https://www.linkedin.com/in/your-handle
  },

  // Random facts for the `fact` command
  facts: [
    "I finished university with a 4.0 GPA and made the Dean's Honours List every year.",
    "I've written code for check deposits, ad platforms, CI/CD pipelines and digital forensics tools.",
    "At Magnet Forensics I dug into WeChat and Snapchat data at the byte level to help investigators recover evidence.",
    "Before graduating I'd done 5 co-op terms at 3 different companies.",
    "This site has hidden commands. Try poking around 👀",
  ],
};
