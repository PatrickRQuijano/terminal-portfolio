(() => {
  "use strict";

  const P = window.PROFILE;
  const $ = (s) => document.querySelector(s);
  const screen = $("#screen");
  const output = $("#output");
  const input = $("#cmd");
  const typedEl = $("#typed");
  const promptLine = $("#prompt-line");
  const win = $("#window");

  const THEMES = ["neon", "matrix", "amber", "synthwave", "ice"];
  const START = Date.now();

  let busy = false;      // a command is currently animating
  let skipping = false;  // user asked to fast-forward the animation
  let firstCommand = true;
  const history = JSON.parse(localStorage.getItem("term-history") || "[]");
  let hIdx = history.length;

  // ---------- helpers ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sleep = (ms) => (skipping ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));
  const scrollDown = () => { screen.scrollTop = screen.scrollHeight; };
  const rand = (a) => a[Math.floor(Math.random() * a.length)];
  const chip = (cmd, label = cmd, cls = "") => `<span class="cmd-link ${cls}" data-cmd="${esc(cmd)}">${esc(label)}</span>`;
  const promptHTML = () =>
    `<span class="prompt">${esc(P.user)}<span class="at">@</span><span class="host">${esc(P.host)}</span>:<span class="path">~</span>$</span>`;

  function line(html = "", cls = "") {
    const el = document.createElement("div");
    el.className = `line in ${cls}`;
    el.innerHTML = html;
    output.appendChild(el);
    scrollDown();
    return el;
  }
  const gap = () => line("", "gap");

  // Typewriter that understands HTML: types each text node in turn.
  async function type(html, { speed = 8, cls = "", step = 2 } = {}) {
    const el = line("", cls);
    el.innerHTML = html;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push([walker.currentNode, walker.currentNode.textContent]);
    nodes.forEach(([n]) => (n.textContent = ""));
    el.classList.add("typing");
    for (const [n, txt] of nodes) {
      for (let i = 0; i < txt.length; ) {
        if (skipping) { n.textContent = txt; break; }
        i = Math.min(txt.length, i + step);
        n.textContent = txt.slice(0, i);
        scrollDown();
        await sleep(speed);
      }
    }
    el.classList.remove("typing");
    return el;
  }

  // "Hacker decode" effect: random glyphs settle into the real text.
  async function decode(text, cls = "accent bold") {
    const glyphs = "!<>-_\\/[]{}=+*^?#$%&@01ABCDEF";
    const el = line("", cls);
    const frames = 18;
    for (let f = 0; f <= frames; f++) {
      if (skipping) break;
      const reveal = Math.floor((f / frames) * text.length);
      el.textContent = [...text].map((c, i) => (i < reveal || c === " " ? c : rand(glyphs))).join("");
      await sleep(28);
    }
    el.textContent = text;
    return el;
  }

  async function heading(text) {
    gap();
    await decode(`▍${text}`);
    line(`<span class="dim">${"─".repeat(Math.min(48, text.length + 12))}</span>`);
  }

  // Lines that slide in one after another.
  async function stagger(htmlLines, delay = 60, cls = "") {
    for (const h of htmlLines) { line(h, cls); await sleep(delay); }
  }

  function flash(color = "") {
    const f = $("#flash");
    f.style.background = color;
    f.classList.remove("go"); void f.offsetWidth; f.classList.add("go");
  }

  // ---------- commands ----------
  const FILES = {
    "about.txt": () => run("about", true),
    "skills.json": () => run("skills", true),
    "projects/": () => run("projects", true),
    "contact.md": () => run("contact", true),
    "secret.txt": async () => {
      await type(`<span class="warn">🔒 ACCESS DENIED.</span> <span class="dim">...just kidding.</span>`);
      await type(`The secret is that there are hidden commands. Try ${chip("matrix")} or ${chip("hack")} 😉`);
    },
  };

  const COMMANDS = {
    help: {
      desc: "List all available commands",
      async run() {
        await heading("AVAILABLE COMMANDS");
        const rows = Object.entries(COMMANDS)
          .filter(([, c]) => !c.hidden)
          .map(([name, c]) => `<div class="help-row">${chip(name)}<span class="dim">${esc(c.desc)}</span></div>`);
        await stagger(rows, 35);
        gap();
        line(`<span class="dim">Tips: click any command · <span class="accent">Tab</span> autocompletes · <span class="accent">↑/↓</span> history · <span class="accent">Ctrl+L</span> clears · <span class="accent">Esc</span> skips animations</span>`);
      },
    },

    about: {
      desc: "Who am I?",
      async run() {
        await heading("ABOUT ME");
        for (const p of P.about) { await type(esc(p), { speed: 10 }); gap(); }
        line(`<span class="dim">📍</span> ${esc(P.location)}`);
        gap();
        line(`<span class="dim">Next up:</span> ${chip("skills")} ${chip("projects")} ${chip("contact")}`);
      },
    },

    whoami: {
      desc: "The short version",
      async run() {
        await type(`<span class="accent bold">${esc(P.name)}</span> <span class="dim">—</span> ${esc(P.role)}`);
      },
    },

    skills: {
      desc: "Languages, tools & levels",
      async run() {
        await heading("SKILLS");
        for (const g of P.skills) {
          line(`<span class="accent2 bold">» ${esc(g.group)}</span>`);
          if (g.tags) {
            line(g.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join(""));
            await sleep(110);
            gap();
            continue;
          }
          for (const s of g.items) {
            const el = line(
              `<div class="skill"><span>${esc(s.name)}</span><div class="bar"><i></i></div><span class="pct dim">0%</span></div>`
            );
            const bar = el.querySelector("i");
            const pct = el.querySelector(".pct");
            requestAnimationFrame(() => (bar.style.width = s.level + "%"));
            countUp(pct, s.level);
            await sleep(110);
          }
          gap();
        }
      },
    },

    projects: {
      desc: "Things I've built",
      async run() {
        await heading("PROJECTS");
        for (const [i, p] of P.projects.entries()) {
          const link = p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">↗ ${esc(p.link.replace(/^https?:\/\//, ""))}</a>` : "";
          line(
            `<div class="card"><span class="dim">[${String(i + 1).padStart(2, "0")}]</span> <span class="accent bold">${esc(p.name)}</span><br>` +
              `${esc(p.desc)}<br>${p.tech.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}` +
              (link ? `<br><span style="display:inline-block;margin-top:6px">${link}</span>` : "") +
              `</div>`
          );
          await sleep(140);
        }
      },
    },

    experience: {
      desc: "Where I've worked",
      async run() {
        await heading("EXPERIENCE");
        for (const e of P.experience) {
          line(
            `<div class="card"><span class="accent bold">${esc(e.title)}</span> <span class="dim">@</span> <span class="accent2">${esc(e.org)}</span>` +
              ` <span class="dim">· ${esc(e.when)}</span><br>${e.points.map((p) => `<span class="ok">▸</span> ${esc(p)}`).join("<br>")}</div>`
          );
          await sleep(140);
        }
      },
    },

    education: {
      desc: "Where I've studied",
      async run() {
        await heading("EDUCATION");
        for (const e of P.education) {
          await type(`<span class="ok">🎓</span> <span class="accent bold">${esc(e.school)}</span> <span class="dim">· ${esc(e.when)}</span>`);
          line(`   ${esc(e.degree)}`);
          if (e.gpa) line(`   <span class="dim">GPA:</span> <span class="ok bold">${esc(e.gpa)}</span>`);
          if (e.notes) await stagger(e.notes.map((n) => `   <span class="warn">★</span> ${esc(n)}`), 90);
        }
      },
    },

    contact: {
      desc: "How to reach me",
      async run() {
        await heading("CONTACT");
        const c = P.contact;
        const rows = [];
        if (c.email) rows.push(`<span class="ok">✉</span>  email     <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`);
        if (c.github) rows.push(`<span class="ok">⌥</span>  github    <a href="${esc(c.github)}" target="_blank" rel="noopener">${esc(c.github.replace(/^https?:\/\//, ""))}</a>`);
        if (c.linkedin) rows.push(`<span class="ok">in</span> linkedin  <a href="${esc(c.linkedin)}" target="_blank" rel="noopener">${esc(c.linkedin.replace(/^https?:\/\//, ""))}</a>`);
        await stagger(rows, 120);
        gap();
        line(`<span class="dim">Or type</span> ${chip("github")} <span class="dim">to open my GitHub.</span>`);
      },
    },

    github: {
      desc: "Open my GitHub",
      async run() {
        await fakeProgress("Opening GitHub", 600);
        window.open(P.contact.github, "_blank", "noopener");
      },
    },

    neofetch: {
      desc: "System info, but make it me",
      async run() {
        const logo = [
          "    ____  ____    ",
          "   / __ \\/ __ \\   ",
          "  / /_/ / / / /   ",
          " / ____/ /_/ /    ",
          "/_/    \\___\\_\\    ",
        ].join("\n");
        const up = Math.floor((Date.now() - START) / 1000);
        const info = [
          `<span class="accent bold">${esc(P.user)}</span>@<span class="accent bold">${esc(P.host)}</span>`,
          `<span class="dim">${"-".repeat(P.user.length + P.host.length + 1)}</span>`,
          `<span class="accent2">OS</span>: PatrickOS ${new Date().getFullYear()}.12 x86_64`,
          `<span class="accent2">Host</span>: ${esc(P.name)}`,
          `<span class="accent2">Role</span>: ${esc(P.role)}`,
          `<span class="accent2">Uptime</span>: ${Math.floor(up / 60)}m ${up % 60}s`,
          `<span class="accent2">Shell</span>: psh 1.0 (patrick shell)`,
          `<span class="accent2">Theme</span>: ${document.documentElement.dataset.theme}`,
          `<span class="accent2">Resolution</span>: ${innerWidth}x${innerHeight}`,
          `<span class="accent2">Languages</span>: ${P.skills[0].items.slice(0, 5).map((s) => esc(s.name)).join(", ")}`,
          `<span class="accent2">Coffee</span>: ████████░░ 80%`,
          `<span class="swatches">${["--err", "--warn", "--ok", "--accent", "--accent2", "--fg", "--dim"].map((v) => `<span style="background:var(${v})"></span>`).join("")}</span>`,
        ];
        const el = line(`<div class="neofetch"><div class="logo"></div><div class="info"></div></div>`);
        el.querySelector(".logo").textContent = logo;
        const box = el.querySelector(".info");
        for (const i of info) {
          const d = document.createElement("div");
          d.className = "line in";
          d.innerHTML = i;
          box.appendChild(d);
          scrollDown();
          await sleep(55);
        }
      },
    },

    ls: {
      desc: "List files",
      async run() {
        line(Object.keys(FILES).map((f) => (f.endsWith("/") ? `<span class="accent bold">${f}</span>` : chip(`cat ${f}`, f))).join("   "));
      },
    },

    cat: {
      desc: "Read a file (try: cat about.txt)",
      async run(args) {
        const f = args[0];
        if (!f) return line(`<span class="err">cat: missing file operand.</span> Try ${chip("ls")}`);
        if (FILES[f] && !f.endsWith("/")) return FILES[f]();
        if (f === "projects/" || f === "projects") return line(`<span class="err">cat: ${esc(f)}: Is a directory</span>`);
        line(`<span class="err">cat: ${esc(f)}: No such file or directory</span>`);
      },
    },

    theme: {
      desc: `Change colours (${THEMES.join(", ")})`,
      async run(args) {
        const cur = document.documentElement.dataset.theme;
        let next = args[0];
        if (!next) next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
        if (!THEMES.includes(next)) {
          line(`<span class="err">Unknown theme "${esc(next)}".</span> Pick one: ${THEMES.map((t) => chip(`theme ${t}`, t)).join(" ")}`);
          return;
        }
        screen.classList.add("glitch");
        flash();
        document.documentElement.dataset.theme = next;
        localStorage.setItem("term-theme", next);
        setTimeout(() => screen.classList.remove("glitch"), 1100);
        await type(`<span class="ok">✔</span> Theme set to <span class="accent bold">${next}</span>. Others: ${THEMES.filter((t) => t !== next).map((t) => chip(`theme ${t}`, t)).join(" ")}`);
      },
    },

    banner: {
      desc: "Show the banner again",
      async run() { await showBanner(); },
    },

    fact: {
      desc: "A random fact about me",
      async run() { await type(`<span class="warn">💡</span> ${esc(rand(P.facts))}`, { speed: 14 }); },
    },

    history: {
      desc: "Commands you've run",
      async run() {
        if (!history.length) return line(`<span class="dim">No history yet.</span>`);
        await stagger(history.slice(-20).map((h, i) => `<span class="dim">${String(i + 1).padStart(4)}</span>  ${chip(h)}`), 25);
      },
    },

    date: { desc: "Current date & time", async run() { await type(new Date().toString()); } },

    echo: { desc: "Print some text", async run(args) { line(esc(args.join(" "))); } },

    clear: { desc: "Clear the screen", async run() { output.innerHTML = ""; } },

    exit: {
      desc: "Power off the terminal",
      async run() {
        await type(`<span class="warn">Shutting down...</span> <span class="dim">bye 👋</span>`);
        await sleep(400);
        win.classList.add("off");
        await new Promise((r) => setTimeout(r, 700));
        const o = document.createElement("div");
        o.className = "reboot";
        o.innerHTML = `<div>[ system halted ] &nbsp; <b>click</b> or press any key to reboot</div>`;
        document.body.appendChild(o);
        await new Promise((resolve) => {
          const go = () => { o.remove(); removeEventListener("keydown", go); resolve(); };
          o.addEventListener("click", go);
          addEventListener("keydown", go);
        });
        output.innerHTML = "";
        win.classList.remove("off");
        win.style.animation = "none"; void win.offsetWidth; win.style.animation = "";
        await boot();
      },
    },

    // ----- hidden easter eggs -----
    matrix: { desc: "Enter the matrix", hidden: true, async run() { await matrixRain(); } },
    hack: {
      desc: "Totally legit hacking", hidden: true,
      async run() {
        await type(`<span class="ok">Initializing hack.exe ...</span>`);
        const targets = ["mainframe", "firewall", "satellite uplink", "the pentagon's wifi", "grandma's facebook"];
        for (const t of targets) await fakeProgress(`Bypassing ${t}`, 320);
        const el = line("", "ok");
        for (let i = 0; i < 14 && !skipping; i++) {
          el.textContent = Array.from({ length: 60 }, () => Math.random().toString(16)[3]).join("");
          await sleep(45);
        }
        el.remove();
        await decode("ACCESS GRANTED", "ok bold");
        await type(`<span class="dim">...to a list of my</span> ${chip("projects")} <span class="dim">. Nice work, hacker.</span>`);
      },
    },
    sudo: {
      desc: "", hidden: true,
      async run(args) {
        if (args.join(" ").startsWith("rm -rf")) return COMMANDS.rm.run(["-rf", "/"]);
        await type(`<span class="err">${esc(P.user)} is not in the sudoers file.</span> This incident will be reported. 🚨`);
      },
    },
    rm: {
      desc: "", hidden: true,
      async run(args) {
        if (!args.includes("-rf")) return line(`<span class="err">rm: permission denied</span>`);
        await type(`<span class="err">Deleting everything...</span>`);
        for (const n of ["/bin", "/home", "/usr", "my-will-to-live", "the-internet"]) await fakeProgress(`rm ${n}`, 200, "err");
        screen.classList.add("glitch"); flash();
        await sleep(600); screen.classList.remove("glitch");
        await type(`<span class="ok">Just kidding.</span> Everything's fine. Please don't do that on a real computer.`);
      },
    },
    coffee: { desc: "", hidden: true, async run() { await type("☕ Brewing... <span class='ok'>done.</span> Productivity +20%"); } },
    hello: { desc: "", hidden: true, async run() { await type(`Hey there! 👋 Type ${chip("about")} to learn about me.`); } },
    hi: { desc: "", hidden: true, async run() { await COMMANDS.hello.run(); } },
    pwd: { desc: "", hidden: true, async run() { line(`/home/${esc(P.user)}`); } },
    vim: { desc: "", hidden: true, async run() { await type(`<span class="dim">You're now stuck in vim forever.</span> Just kidding — this is a website. 😅`); } },
  };

  // ---------- effects ----------
  function countUp(el, target) {
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 1100);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))) + "%";
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  async function fakeProgress(label, ms = 500, cls = "ok") {
    const el = line("", "progress");
    const width = 24;
    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const k = skipping ? 1 : s / steps;
      const n = Math.round(k * width);
      el.innerHTML = `${esc(label.padEnd(26))} <span class="${cls}">[${"█".repeat(n)}${"░".repeat(width - n)}]</span> ${String(Math.round(k * 100)).padStart(3)}%`;
      if (skipping) break;
      await sleep(ms / steps);
    }
  }

  async function matrixRain(duration = 6000) {
    const c = $("#matrix");
    const ctx = c.getContext("2d");
    c.width = innerWidth; c.height = innerHeight;
    const size = 16;
    const cols = Math.ceil(c.width / size);
    const drops = Array.from({ length: cols }, () => Math.random() * -50);
    const chars = "アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF<>/{}$#";
    const color = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#39ff14";
    c.classList.add("on");
    line(`<span class="dim">Entering the matrix... (press any key to escape)</span>`);
    const end = Date.now() + duration;
    await new Promise((resolve) => {
      const frame = () => {
        ctx.fillStyle = "rgba(0,0,0,0.08)";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.font = `${size}px monospace`;
        drops.forEach((y, i) => {
          ctx.fillStyle = Math.random() > 0.97 ? "#fff" : color;
          ctx.fillText(rand(chars), i * size, y * size);
          drops[i] = y * size > c.height && Math.random() > 0.975 ? 0 : y + 1;
        });
        if (Date.now() < end && !skipping) requestAnimationFrame(frame);
        else resolve();
      };
      frame();
    });
    c.classList.remove("on");
    setTimeout(() => ctx.clearRect(0, 0, c.width, c.height), 500);
    await type(`<span class="ok">Wake up, ${esc(P.user)}...</span>`);
  }

  async function showBanner() {
    const el = line("", "banner glitch");
    for (const row of P.banner) {
      const r = document.createElement("span");
      r.className = "row";
      r.textContent = row;
      el.appendChild(r);
      scrollDown();
      await sleep(70);
    }
    setTimeout(() => el.classList.remove("glitch"), 1100);
  }

  // ---------- boot ----------
  async function boot() {
    busy = true;
    promptLine.classList.add("hidden");
    skipping = false;
    const steps = [
      ["Loading kernel modules", "ok"],
      ["Mounting /home/" + P.user, "ok"],
      ["Starting caffeine.service", "ok"],
      ["Calibrating cool animations", "ok"],
      ["Compiling personality", "warn"],
      ["Establishing vibe", "ok"],
    ];
    line(`<span class="dim">PatrickOS BIOS v${new Date().getFullYear()}.12 — press <span class="accent">any key</span> to skip</span>`);
    await sleep(250);
    for (const [s, kind] of steps) {
      await sleep(90 + Math.random() * 140);
      line(`<span class="${kind}">[ ${kind === "ok" ? " OK " : "WARN"} ]</span> ${esc(s)}${kind === "warn" ? ' <span class="dim">(too much personality)</span>' : ""}`);
    }
    await fakeProgress("Booting", 700);
    await sleep(250);
    output.innerHTML = "";
    flash();
    await showBanner();
    await type(`<span class="dim">//</span> <span class="accent2 bold">${esc(P.name)}</span> <span class="dim">—</span> ${esc(P.role)}`, { speed: 14 });
    gap();
    await type(`Welcome to my corner of the internet. This is an interactive terminal — explore it like a real shell.`, { speed: 6 });
    gap();
    line(`<span class="ok">➜</span> To get started, type ${chip("help", "help", "pulse")} and press <span class="accent">Enter</span> to see all available commands.`);
    line(`<span class="dim">  or jump straight to:</span> ${chip("about")} ${chip("projects")} ${chip("skills")} ${chip("neofetch")}`);
    gap();
    skipping = false;
    busy = false;
    promptLine.classList.remove("hidden");
    renderInput();
    focus();
  }

  // ---------- running commands ----------
  async function run(raw, nested = false) {
    const text = raw.trim();
    if (!nested) {
      line(`${promptHTML()} <span>${esc(text)}</span>`, "echo");
      if (text && history[history.length - 1] !== text) {
        history.push(text);
        localStorage.setItem("term-history", JSON.stringify(history.slice(-100)));
      }
      hIdx = history.length;
    }
    if (!text) return;
    const [name, ...args] = text.split(/\s+/);
    const cmd = COMMANDS[name.toLowerCase()];
    if (!cmd) {
      const guess = closest(name.toLowerCase());
      screen.classList.add("shake");
      flash("var(--err)");
      setTimeout(() => screen.classList.remove("shake"), 500);
      const shown = name.length > 30 ? name.slice(0, 30) + "…" : name;
      const el = await decode(`✖ INVALID COMMAND: "${shown}"`, "err bold");
      el.innerHTML = `<span class="err-box">${esc(el.textContent)}</span>`;
      await type(
        guess
          ? `<span class="dim">psh: command not found. Did you mean</span> ${chip(guess)}<span class="dim">?</span>`
          : `<span class="dim">psh: command not found. Type</span> ${chip("help")} <span class="dim">to see what I can do.</span>`,
        { speed: 10 }
      );
      return;
    }
    await cmd.run(args);
  }

  async function execute(raw) {
    if (busy) return;
    busy = true;
    skipping = false;
    firstCommand = false;
    input.value = "";
    promptLine.classList.add("hidden");
    try { await run(raw); } catch (e) { line(`<span class="err">${esc(e.message)}</span>`); }
    skipping = false;
    busy = false;
    promptLine.classList.remove("hidden");
    renderInput();
    scrollDown();
    focus();
  }

  function closest(word) {
    const names = Object.keys(COMMANDS);
    let best = null, bestD = 3;
    for (const n of names) {
      const d = lev(word, n);
      if (d < bestD) { bestD = d; best = n; }
    }
    return best;
  }
  function lev(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return dp[a.length][b.length];
  }

  // ---------- input & autocomplete ----------
  function completions(value) {
    const parts = value.split(" ");
    if (parts.length === 1) {
      return Object.keys(COMMANDS).filter((c) => !COMMANDS[c].hidden && c.startsWith(parts[0].toLowerCase()) && parts[0]);
    }
    const [cmd, arg = ""] = parts;
    const pool = cmd === "cat" ? Object.keys(FILES) : cmd === "theme" ? THEMES : [];
    return pool.filter((p) => p.startsWith(arg)).map((p) => `${cmd} ${p}`);
  }

  function ghostFor(value) {
    if (!value) return firstCommand ? "help" : "";
    const m = completions(value)[0];
    return m && m !== value ? m.slice(value.length) : "";
  }

  function renderInput() {
    const v = input.value;
    const pos = input.selectionStart ?? v.length;
    const before = esc(v.slice(0, pos));
    const at = v[pos] ? esc(v[pos]) : " ";
    const after = esc(v.slice(pos + 1));
    const ghost = pos === v.length ? ghostFor(v) : "";
    let html = before;
    if (ghost) html += `<span class="cursor">${esc(ghost[0])}</span><span class="ghost">${esc(ghost.slice(1))}</span>`;
    else html += `<span class="cursor">${at}</span>${after}`;
    if (!v && firstCommand) html += `<span class="ghost-hint">← press Tab or Enter</span>`;
    typedEl.innerHTML = html;
    $("#prompt").innerHTML = promptHTML();
  }

  function focus() {
    // Avoid popping the mobile keyboard unless the user taps.
    if (matchMedia("(pointer: fine)").matches) input.focus({ preventScroll: true });
  }

  input.addEventListener("input", () => { renderInput(); scrollDown(); });
  input.addEventListener("keyup", renderInput);
  input.addEventListener("click", renderInput);

  input.addEventListener("keydown", (e) => {
    if (busy) return;
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation(); // don't let this same keypress also trigger "skip animation"
      if (e.repeat) return;
      const v = input.value || (firstCommand ? "help" : "");
      execute(v);
    } else if (e.key === "Tab" || (e.key === "ArrowRight" && input.selectionStart === input.value.length && ghostFor(input.value))) {
      e.preventDefault();
      const v = input.value;
      const g = ghostFor(v);
      const all = completions(v);
      if (g) input.value = v + g;
      else if (all.length > 1) {
        line(`${promptHTML()} ${esc(v)}`, "echo");
        line(all.map((a) => chip(a, a.split(" ").pop())).join("  "));
      }
      renderInput();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (hIdx > 0) { hIdx--; input.value = history[hIdx]; }
      setTimeout(renderInput);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hIdx < history.length - 1) { hIdx++; input.value = history[hIdx]; }
      else { hIdx = history.length; input.value = ""; }
      setTimeout(renderInput);
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      output.innerHTML = "";
    } else if (e.key === "c" && e.ctrlKey && !getSelection().toString()) {
      line(`${promptHTML()} ${esc(input.value)}^C`, "echo");
      input.value = "";
      renderInput();
    } else {
      setTimeout(renderInput);
    }
  });

  // Any key while busy = fast-forward the animation.
  addEventListener("keydown", (e) => {
    if (busy && !["Shift", "Control", "Alt", "Meta", "CapsLock"].includes(e.key)) {
      skipping = true;
    }
  });

  // Click anywhere to focus; click a chip to run it.
  document.addEventListener("click", (e) => {
    const c = e.target.closest("[data-cmd]");
    if (c) {
      e.preventDefault();
      if (busy) { skipping = true; return; }
      execute(c.dataset.cmd);
      return;
    }
    if (!getSelection().toString() && !e.target.closest("a")) input.focus({ preventScroll: true });
  });

  // Clock in the title bar
  const clock = $("#clock");
  const tick = () => (clock.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  tick(); setInterval(tick, 10000);

  // Restore saved theme, then boot.
  const saved = localStorage.getItem("term-theme");
  if (THEMES.includes(saved)) document.documentElement.dataset.theme = saved;
  $("#title").textContent = `${P.user}@${P.host}: ~`;
  boot();
})();
