// ============================================================
//  EDIT ME — everything the terminal says about you lives here.
//  Anything marked "TODO" is placeholder text to replace.
// ============================================================
window.PROFILE = {
  name: "Patrick Quijano",
  user: "patrick",          // shown in the prompt: patrick@portfolio:~$
  host: "portfolio",
  role: "Developer · Student · Builder of things", // TODO
  location: "Earth 🌍",                             // TODO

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
    "Hey, I'm Patrick 👋",
    "TODO: A couple of sentences about who you are, what you're studying or working on, and what gets you excited about code.",
    "TODO: Something fun — hobbies, what you do when you're not at a keyboard, a hot take.",
  ],

  // level is 0–100
  skills: [
    { group: "Languages", items: [
      { name: "JavaScript", level: 80 },
      { name: "Python",     level: 75 },
      { name: "Java",       level: 70 },
      { name: "C",          level: 60 },
    ]},
    { group: "Tools & Frameworks", items: [
      { name: "Git / GitHub", level: 75 },
      { name: "Linux",        level: 75 },
      { name: "Angular",      level: 55 },
      { name: "Docker",       level: 50 },
    ]},
  ],

  projects: [
    {
      name: "terminal-portfolio",
      desc: "This website! An interactive terminal with boot sequences, glitch effects, themes and a matrix mode.",
      tech: ["HTML", "CSS", "JavaScript"],
      link: "https://github.com/PatrickRQuijano/terminal-portfolio",
    },
    {
      name: "TODO-project-two",
      desc: "TODO: What it does, and the most interesting problem you solved building it.",
      tech: ["Python"],
      link: "",
    },
  ],

  experience: [
    { title: "TODO: Role", org: "TODO: Company", when: "20XX – Present",
      points: ["TODO: What you did and the impact it had."] },
  ],

  education: [
    { school: "TODO: School", degree: "TODO: Program / Degree", when: "20XX – 20XX" },
  ],

  contact: {
    email:    "you@example.com",                       // TODO
    github:   "https://github.com/PatrickRQuijano",
    linkedin: "",                                      // TODO: e.g. https://linkedin.com/in/you
  },

  // Random facts for the `fact` command
  facts: [
    "TODO: I once…",
    "TODO: My favourite keyboard shortcut is…",
    "This site has hidden commands. Try poking around 👀",
  ],
};
