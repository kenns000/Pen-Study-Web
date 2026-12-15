// Static tab content carried over from the previous version of the
// library: the Labs route and platform cards, methodology steps, ports,
// the pre-flight checklist, sources, and the quiz tab's folded course
// material. Backticks in body text mark `code` spans.

import type { LabLink } from "./data";

export interface LabStep {
  n: string;
  title: string;
  body: string;
  links: LabLink[];
}

export const LAB_ROUTE: LabStep[] = [
  {
    n: "01 · LINUX FIRST",
    title: "OverTheWire — Bandit",
    body: "34 SSH levels that teach the Linux command line by doing: files, permissions, `find`, `grep`, `cut`, pipes. The single best drill for Course 4 and the Command Shelf.",
    links: [["Bandit wargame", "https://overthewire.org/wargames/bandit/"]],
  },
  {
    n: "02 · FOUNDATIONS",
    title: "TryHackMe — Pre Security & Beginner Path",
    body: "Browser-based guided rooms on networking, how the web works, Linux and Windows — the foundations under Courses 1–3, with a machine to attack in almost every room.",
    links: [
      ["Beginner Path", "https://tryhackme.com/beginner-path"],
      ["Free rooms", "https://tryhackme.com/free-rooms"],
    ],
  },
  {
    n: "03 · WEB",
    title: "PortSwigger Web Security Academy",
    body: "The web lab standard: free interactive labs for every OWASP class — SQLi, XSS, CSRF, SSRF, XXE, access control, JWT, file upload — at Apprentice, Practitioner and Expert level, built for Burp Suite.",
    links: [
      ["All labs", "https://portswigger.net/web-security/all-labs"],
      ["Academy home", "https://portswigger.net/web-security"],
    ],
  },
  {
    n: "04 · LOCAL TARGETS",
    title: "DVWA & OWASP Juice Shop",
    body: "Deliberately vulnerable apps you run yourself in Docker, on localhost only. DVWA shows the same bug at four security levels with the source beside it; Juice Shop is a modern shop with 100+ challenges across the whole Top 10.",
    links: [
      ["DVWA", "https://github.com/digininja/DVWA"],
      ["Juice Shop", "https://owasp.org/projects/juice-shop"],
    ],
  },
  {
    n: "05 · FULL MACHINES",
    title: "Hack The Box — Starting Point & Academy",
    body: "Starting Point machines walk you service by service — FTP, SMB, Redis, RDP, SQL — exactly the Ports tab in practice. Academy adds the structured modules behind them (Nmap, footprinting, privesc, password attacks).",
    links: [
      ["HTB Labs", "https://hackthebox.com/"],
      ["HTB Academy", "https://academy.hackthebox.com"],
    ],
  },
  {
    n: "06 · STRETCH",
    title: "VulnHub, PentesterLab & picoCTF",
    body: "When the guided labs feel easy: VulnHub's downloadable vulnerable VMs for full kill-chains at home, PentesterLab's web exercises built from real CVEs, and picoCTF's gym for short, category-by-category challenges.",
    links: [
      ["VulnHub", "https://vulnhub.com/"],
      ["PentesterLab", "https://pentesterlab.com"],
      ["picoCTF", "https://picoctf.org"],
    ],
  },
];

export interface Platform {
  cost: string;
  title: string;
  body: string;
  meta: string;
  links: LabLink[];
}

export const LAB_PLATFORMS: Platform[] = [
  {
    cost: "Free",
    title: "PortSwigger Web Security Academy",
    body: "Interactive web labs from the makers of Burp Suite, each with the theory first. The default lab for anything in the OWASP and Payloads sections.",
    meta: "Best for: OWASP Top 10 · Payloads · Burp Suite",
    links: [
      ["All labs", "https://portswigger.net/web-security/all-labs"],
      ["SQL injection labs", "https://portswigger.net/web-security/sql-injection"],
    ],
  },
  {
    cost: "Free tier · Premium unlocks paths",
    title: "TryHackMe",
    body: "650+ free rooms plus guided learning paths — Pre Security for foundations, and the Jr Penetration Tester path for the full methodology end to end. Runs in your browser via AttackBox.",
    meta: "Best for: Methodology · Recon · Tools · Courses 1–3",
    links: [
      ["Free rooms", "https://tryhackme.com/free-rooms"],
      [
        "Jr Penetration Tester path",
        "https://tryhackme.com/resources/blog/jr-penetration-tester-learning-path-rebuilt-for-2026",
      ],
    ],
  },
  {
    cost: "Tier 0 free",
    title: "Hack The Box Academy",
    body: "Structured modules with hands-on exercises and an in-browser Pwnbox: Penetration Testing Process, Network Enumeration with Nmap, Footprinting, Web Application Attacks, Linux & Windows Privilege Escalation, Password Attacks.",
    meta: "Best for: Methodology · Recon · Linux privesc · Hashcat",
    links: [["HTB Academy", "https://academy.hackthebox.com"]],
  },
  {
    cost: "Free tier · VIP for retired machines",
    title: "Hack The Box Labs — Starting Point",
    body: "Guided beginner machines, one service at a time: Fawn (FTP), Dancing (SMB), Redeemer (Redis), Explosion (RDP), Appointment (SQL injection), Archetype (MSSQL / xp_cmdshell). Then the full active machine list when you're ready.",
    meta: "Best for: Ports · Recon · Exploitation · Post-exploitation",
    links: [["HTB Labs", "https://hackthebox.com/"]],
  },
  {
    cost: "Free",
    title: "OverTheWire",
    body: "Volunteer-run wargames. Bandit teaches Linux over SSH; afterwards Natas is the web game and Krypton the cryptography game. No setup — just an SSH client.",
    meta: "Best for: Linux · Command Shelf · Course 4",
    links: [["Bandit", "https://overthewire.org/wargames/bandit/"]],
  },
  {
    cost: "Free · runs locally",
    title: "OWASP Juice Shop",
    body: "A modern, deliberately insecure shop (Node / Angular) with 100+ scored challenges covering the entire OWASP Top 10 and more. Run it in Docker, bound to localhost.",
    meta: "Best for: OWASP Top 10 · Course 5 web vulnerabilities",
    links: [["Juice Shop project", "https://owasp.org/projects/juice-shop"]],
  },
  {
    cost: "Free · runs locally",
    title: "DVWA — Damn Vulnerable Web Application",
    body: "The classic first web target: SQLi, XSS, CSRF, command injection, file inclusion and brute force, each at Low / Medium / High / Impossible so you can watch the fix change the attack. Never expose it to the internet.",
    meta: "Best for: OWASP basics · Payloads · Hydra brute force",
    links: [["DVWA on GitHub", "https://github.com/digininja/DVWA"]],
  },
  {
    cost: "Free · runs locally",
    title: "OWASP WebGoat",
    body: "OWASP's guided teaching app: each vulnerability is a lesson that explains the flaw, then makes you exploit it, then shows the source. Best when you want the “why”, not just the flag.",
    meta: "Best for: OWASP concepts · Auth failures · Course 5",
    links: [["WebGoat project", "https://owasp.org/www-project-webgoat/"]],
  },
  {
    cost: "Free · runs locally",
    title: "VulnHub",
    body: "A library of community-built vulnerable VMs you download and run at home — full machines with a user flag and a root flag, from easy to hard. Where Metasploit and privilege-escalation practice gets realistic.",
    meta: "Best for: Full machines · Metasploit · Privesc",
    links: [["VulnHub", "https://vulnhub.com/"]],
  },
  {
    cost: "Free exercises · Pro paid",
    title: "PentesterLab",
    body: "Focused web exercises built from real vulnerabilities and CVEs — nothing emulated — grouped into badges for Unix, interception, authentication and code review.",
    meta: "Best for: Payloads · JWT · SSRF / XXE · Code review",
    links: [["PentesterLab", "https://pentesterlab.com"]],
  },
  {
    cost: "Free",
    title: "picoCTF — picoGym",
    body: "Carnegie Mellon's CTF gym: short challenges by category — General Skills, Web Exploitation, Cryptography, Forensics, Reverse Engineering, Binary Exploitation. Ideal for 20-minute drills; picoCTF now continues as the CyLab Security Academy.",
    meta: "Best for: Course 4 skills · Web basics · Mixed drills",
    links: [["picoCTF", "https://picoctf.org"]],
  },
];

/* Free / open AI and LLM labs, added 2026-12-14 at the user's request.
   Each card carries what it is, its level (in `meta`), its cost (the
   tag) and labelled links, matching the platform cards above. */
export const AI_LABS: Platform[] = [
  {
    cost: "Free",
    title: "PortSwigger Web Security Academy — Web LLM attacks",
    body: "Hands-on labs attacking LLM-powered web apps: prompt injection, leaking training data and system prompts, and abusing LLM integrations and APIs, with the theory first in the usual Academy style.",
    meta: "Level: Apprentice–Expert · Best for: prompt injection · LLM app attacks in Burp",
    links: [
      ["Web LLM attacks labs", "https://portswigger.net/web-security/llm-attacks"],
    ],
  },
  {
    cost: "Free",
    title: "Microsoft Learn — AI Red Teaming 101",
    body: "Microsoft's AI Red Team training series: modular episodes on generative AI vulnerabilities, direct and indirect prompt injection, multi-turn attacks and mitigations, with hands-on labs and automation using PyRIT, Microsoft's open-source Python Risk Identification Tool.",
    meta: "Level: Introductory (101), modular · Best for: AI red teaming · PyRIT automation",
    links: [
      [
        "AI Red Teaming 101 on Microsoft Learn",
        "https://learn.microsoft.com/en-us/security/ai-red-team/training",
      ],
      [
        "Hands-on playground labs (GitHub)",
        "https://github.com/microsoft/AI-Red-Teaming-Playground-Labs",
      ],
    ],
  },
  {
    cost: "Free · no account needed",
    title: "Lakera — Gandalf: Agent Breaker",
    body: "A free browser game: attack 10 fictional AI apps — a cycling coach, a legal assistant, a code reviewer and more — across 5 levels each, using prompt injection and planted instructions to leak data, steal system prompts or misuse tools. Each attempt is scored out of 100.",
    meta: "Level: Novice–Legendary (5 levels per app) · Best for: prompt injection practice, no setup",
    links: [["Play Gandalf: Agent Breaker", "https://play.lakera.ai/agent-breaker"]],
  },
  {
    cost: "Free rooms · full path needs Premium",
    title: "TryHackMe — AI Security free rooms",
    body: "The free entry rooms of TryHackMe's AI Security path: how AI, ML and LLMs work, the threats AI introduces, and hands-on input manipulation and prompt injection against live LLM agents. The full path beyond these rooms needs Premium.",
    meta: "Level: Beginner / Easy · Best for: AI foundations · first prompt-injection rooms",
    links: [
      ["Building Blocks of AI", "https://tryhackme.com/room/aimlsecuritythreats"],
      ["AI Security Threats", "https://tryhackme.com/room/aisecuritythreats"],
      [
        "Input Manipulation & Prompt Injection",
        "https://tryhackme.com/room/inputmanipulationpromptinjection",
      ],
    ],
  },
  {
    cost: "Free for a limited beta period",
    title: "DeepLearning.AI — Red Teaming LLM Applications",
    body: "A short course (1h 39m) on finding vulnerabilities in LLM applications: attack chatbot apps with prompt injections, then use Giskard's open-source library to automate red-teaming at scale. Basic Python is recommended; graded work needs PRO.",
    meta: "Level: Beginner · 1h 39m · basic Python · Best for: structured LLM red teaming",
    links: [
      [
        "Red Teaming LLM Applications course",
        "https://www.deeplearning.ai/courses/red-teaming-llm-applications",
      ],
    ],
  },
  {
    cost: "Free reference",
    title: "OWASP Top 10 for LLM Applications 2025",
    body: "The reference to keep open beside the labs above: OWASP's ranked list of the critical risks in LLM applications — prompt injection, sensitive information disclosure, excessive agency and more — from the OWASP GenAI Security Project.",
    meta: "Level: All levels · Best for: naming and rating what the labs teach you to exploit",
    links: [
      ["OWASP Top 10 for LLM Applications 2025", "https://genai.owasp.org/llm-top-10/"],
    ],
  },
];

export interface LabTopic {
  code: string;
  title: string;
  body: string;
  links: LabLink[];
}

export const LAB_TOPICS: LabTopic[] = [
  {
    code: "WEB",
    title: "OWASP Top 10 & payloads (XSS, SQLi, SSRF, XXE, JWT, upload)",
    body: "PortSwigger Academy first — one lab set per vulnerability class — then Juice Shop and DVWA locally for the same bugs without hand-holding, and PentesterLab for real-CVE versions.",
    links: [
      ["PortSwigger — all labs", "https://portswigger.net/web-security/all-labs"],
      ["Juice Shop", "https://owasp.org/projects/juice-shop"],
      ["PentesterLab", "https://pentesterlab.com"],
    ],
  },
  {
    code: "CLI",
    title: "Linux & the Command Shelf",
    body: "Bandit's 34 levels are the Command Shelf turned into a game. Follow with TryHackMe's Linux Fundamentals rooms, then HTB Academy's Linux Privilege Escalation module for SUID, sudo and LinPEAS in anger.",
    links: [
      ["Bandit", "https://overthewire.org/wargames/bandit/"],
      ["TryHackMe rooms", "https://tryhackme.com/free-rooms"],
      ["HTB Academy", "https://academy.hackthebox.com"],
    ],
  },
  {
    code: "NET",
    title: "Recon, ports & services",
    body: "HTB Starting Point is the Ports tab as a syllabus — one machine per service. TryHackMe's Nmap rooms and HTB Academy's Footprinting module teach the enumeration behind the scans.",
    links: [
      ["HTB Starting Point", "https://hackthebox.com/"],
      ["TryHackMe rooms", "https://tryhackme.com/free-rooms"],
    ],
  },
  {
    code: "FULL",
    title: "Methodology — a whole engagement",
    body: "TryHackMe's Jr Penetration Tester path runs the PTES phases in order against live targets; HTB machines and VulnHub VMs are where you then do it unguided, notes and reporting included.",
    links: [
      [
        "Jr Penetration Tester path",
        "https://tryhackme.com/resources/blog/jr-penetration-tester-learning-path-rebuilt-for-2026",
      ],
      ["VulnHub", "https://vulnhub.com/"],
    ],
  },
  {
    code: "CERT",
    title: "Certificate Quiz topics, hands-on",
    body: "Core Course 1 and Course 3 ideas — availability under attack, and the everyday service ports — stop being trivia once you've touched the services: Bandit is SSH on a non-standard port, HTB's Explosion is RDP, and TryHackMe's networking rooms cover DNS, PAT and stateful firewalls hands-on.",
    links: [
      ["Bandit (SSH)", "https://overthewire.org/wargames/bandit/"],
      ["HTB (RDP — Explosion)", "https://hackthebox.com/"],
      ["TryHackMe Beginner Path", "https://tryhackme.com/beginner-path"],
    ],
  },
];

export const METHODOLOGY_STEPS: LabStep[] = [
  {
    n: "01 · SCOPE",
    title: "Pre-engagement",
    body: "Written authorisation, in-scope assets, rules of engagement, testing window, emergency contact. No scope, no test.",
    links: [],
  },
  {
    n: "02 · RECON",
    title: "Intelligence gathering",
    body: "OSINT, DNS, subdomains, tech fingerprinting. OSSTMM calls this the information-gathering channel work — know the target before touching it.",
    links: [],
  },
  {
    n: "03 · ENUM",
    title: "Threat modelling & scanning",
    body: "Port and service enumeration, vulnerability scanning, mapping findings to likely attack paths.",
    links: [],
  },
  {
    n: "04 · EXPLOIT",
    title: "Exploitation",
    body: "Prove impact with the minimum necessary exploitation. Document every step as you go — screenshots, timestamps, commands.",
    links: [],
  },
  {
    n: "05 · POST",
    title: "Post-exploitation",
    body: "Privilege escalation, lateral movement, persistence checks — only as far as the scope allows.",
    links: [],
  },
  {
    n: "06 · REPORT",
    title: "Reporting",
    body: "Findings rated by risk, with evidence and remediation. OSSTMM's STAR (Security Test Audit Report) is a useful format reference.",
    links: [],
  },
];

export interface MethodologyFramework {
  tag: string;
  name: string;
  what: string;
  phases: string[];
  adds: string;
  linkLabel: string;
  url: string;
  note?: string;
}

export const METHODOLOGY_FRAMEWORKS: MethodologyFramework[] = [
  {
    tag: "NIST · US GOVERNMENT GUIDE",
    name: "NIST SP 800-115 — Technical Guide to Information Security Testing and Assessment",
    what: "The formal US government guide to planning and running security tests. Written for assessors who need a defensible, repeatable process — strong on rules of engagement, safety, and reporting, not just on hacking technique.",
    phases: [
      "Planning — goals, scope, rules of engagement, approvals and logistics agreed before any testing",
      "Discovery — information gathering and scanning: network discovery, port/service identification, vulnerability scanning",
      "Attack — gaining access, escalating privileges, browsing the system, installing tools, only where discovery shows a viable path",
      "Reporting — analysis, documentation of findings and remediation, presented alongside the test activity",
    ],
    adds: "Adds the engagement discipline the other frameworks assume: formal planning, documented rules of engagement, and reporting treated as a phase in its own right. The best reference for how a real, authorised engagement should be structured end to end.",
    linkLabel: "NIST SP 800-115 (final)",
    url: "https://csrc.nist.gov/pubs/sp/800/115/final",
  },
  {
    tag: "MITRE · ATTACKER BEHAVIOUR",
    name: "MITRE ATT&CK",
    what: "Not a step-by-step methodology but a catalogue of how real attackers actually behave, organised by tactic (the goal) and technique (how they do it) — for example T1003, OS Credential Dumping. Continuously updated from real-world intrusions.",
    phases: [
      "Reconnaissance — gathering information about the target before interaction",
      "Resource Development — building or buying infrastructure, accounts and capabilities",
      "Initial Access — getting a first foothold (phishing, exploiting a public-facing app, valid accounts)",
      "Execution, Persistence & Privilege Escalation — running code, staying in, and gaining higher rights",
      "Defense Evasion, Credential Access & Discovery — avoiding detection while mapping the environment and collecting credentials",
      "Lateral Movement, Collection & Command and Control — moving through the network and gathering data under attacker control",
      "Exfiltration & Impact — stealing the data, or disrupting, encrypting or destroying systems",
    ],
    adds: "Adds the attacker's point of view. Instead of reporting “a bug was found”, you can map a finding to a real technique an adversary would use next — which is how defenders prioritise fixes and build detections.",
    linkLabel: "attack.mitre.org",
    url: "https://attack.mitre.org/",
  },
  {
    tag: "OWASP · WEB TESTING MANUAL",
    name: "OWASP Web Security Testing Guide (WSTG) v4.2",
    what: "The concrete how-to-test manual for web applications: around 90 numbered tests across 12 categories, each with how to test, what to look for, and remediation. Where the OWASP Top 10 names the risks, the WSTG tells you how to test for them.",
    phases: [
      "Information Gathering — fingerprinting, search-engine discovery, configuration and deployment review",
      "Authentication & Session Management — credential transport, account lockout, session fixation and token analysis",
      "Authorization & Access Control — directory traversal, privilege escalation, insecure direct object references",
      "Data Validation & Input Testing — reflected/stored XSS, SQL, LDAP, XML and command injection, HTTP splitting",
      "Error Handling, Cryptography & Business Logic — weak TLS, padding oracles, workflow and payment-logic abuse",
      "Client-Side Testing — DOM XSS, CORS, clickjacking, WebSockets and storage checks",
    ],
    adds: "Adds test-level detail: numbered, repeatable test cases (e.g. WSTG-INFO-02) you can cite in a report, instead of a general “test for XSS”.",
    linkLabel: "wstg.owasp.org",
    url: "https://wstg.owasp.org/",
  },
  {
    tag: "OWASP · VERIFICATION STANDARD",
    name: "OWASP Application Security Verification Standard (ASVS) v5.0",
    what: "A standard of 345 numbered requirements for what “secure” actually means for an application, organised in three assurance levels. It defines the pass/fail bar before testing starts, rather than only listing bugs found afterwards.",
    phases: [
      "Level 1 — for all applications: the baseline every app should meet, largely testable with automated and simple manual checks",
      "Level 2 — for applications handling sensitive data: the recommended standard for most apps, requiring deeper verification",
      "Level 3 — for the highest assurance: military, health, critical infrastructure and similarly high-risk systems",
      "Verification areas — encoding & sanitization, validation, session management, access control, cryptography, data protection, communications, and more, each with numbered requirements",
    ],
    adds: "Adds criteria. A WSTG test tells you how to probe; an ASVS requirement (with its ID and level) tells you whether what you found is actually a failure, and how serious that failure is against an agreed standard.",
    linkLabel: "asvs.owasp.org",
    url: "https://asvs.owasp.org/",
  },
  {
    tag: "OWASP · MOBILE",
    name: "OWASP Mobile Application Security Testing Guide (MASTG) v2.0 + MASVS",
    what: "The mobile equivalent of the WSTG/ASVS pair: the MASVS sets the security requirements for iOS and Android apps, and the MASTG provides around 294 tests for verifying them — data storage, cryptography, authentication, network communication, platform interaction and code quality.",
    phases: [
      "MASVS — the requirements standard: what a secure mobile app must do, by category and control",
      "MASTG — the testing guide: platform-specific tests for Android and iOS that verify each MASVS control",
      "Test areas include — insecure data storage, weak cryptography, insecure authentication/authorisation, network communication, platform interaction, code quality and resilience against reverse engineering",
    ],
    adds: "Adds mobile coverage. Mobile apps fail in different places (local storage, deep links, certificate pinning, reverse engineering), and this is the public standard for testing them.",
    linkLabel: "mas.owasp.org",
    url: "https://mas.owasp.org/",
  },
  {
    tag: "OISSG · 2006 · ARCHIVED",
    name: "ISSAF — Information Systems Security Assessment Framework",
    what: "An older, peer-reviewed assessment framework from the Open Information Systems Security Group (OISSG), published in 2006 (v0.2.1) and no longer maintained. Included here as a learning reference for its clear attacker progression — not as a current guide, and its tool-specific advice is out of date.",
    phases: [
      "Phase 1 — Planning and Preparation: scope, agreements and preparation before testing",
      "Phase 2 — Assessment (9 steps): information gathering; network mapping; vulnerability identification; penetration; gaining access and privilege escalation; further enumeration; compromising remote users/sites; maintaining access; covering tracks",
      "Phase 3 — Reporting, Clean-up and Destroy Artefacts: report findings and remove test files, accounts and artefacts created during the test",
    ],
    adds: "Adds a detailed, memorable 9-step model of how an attacker progresses through a target, plus an explicit clean-up phase many newer summaries skip. Useful for learning adversarial thinking and for building your own checklist — use current guides (NIST, WSTG) for present-day technique.",
    linkLabel: "ISSAF overview — FutureLearn (archived reference)",
    url: "https://www.futurelearn.com/info/courses/ethical-hacking-an-introduction/0/steps/71521",
    note: "The original OISSG site is no longer maintained, so this links to a course page that reproduces and references the 2006 framework rather than to the defunct original.",
  },
  {
    tag: "PCI SSC · COMPLIANCE",
    name: "PCI DSS Penetration Testing Guidance",
    what: "The Payment Card Industry Security Standards Council's guidance on penetration testing for PCI DSS — the compliance-driven side of testing for any organisation that stores, processes or transmits cardholder data. It interprets PCI DSS Requirement 11.3 (now 11.4 in v4.x).",
    phases: [
      "Scope — identify the cardholder data environment (CDE) and everything in scope for testing",
      "Testing — penetration tests at least annually and after significant changes, covering internal and external testing",
      "Segmentation testing — verify that segmentation controls isolating the CDE actually work, at least every six months / annually depending on role",
      "Independence & qualifications — the tester must be organisationally independent of the systems being tested and suitably qualified",
      "Reporting & remediation — document findings, remediate, and retest to confirm fixes",
    ],
    adds: "Adds the regulated-work reality: fixed testing frequency, segmentation validation, tester independence, and evidence that survives an audit. Shows how pen-testing changes when a compliance standard, not just good practice, defines the scope.",
    linkLabel: "PCI SSC — Penetration Testing Guidance (PDF)",
    url: "https://listings.pcisecuritystandards.org/minisite/en/docs/information_supplement_11.3.pdf",
  },
];

export const PORTS: [string, string][] = [
  ["21", "FTP — anonymous login, cleartext creds"],
  ["22", "SSH — brute force, key auth, tunnelling"],
  ["25 / 587", "SMTP — open relay, user enumeration"],
  ["53", "DNS — zone transfer (AXFR), subdomain enum"],
  ["80 / 443", "HTTP/S — the web app itself; start with the WSTG"],
  ["139 / 445", "SMB — shares, EternalBlue-era checks, enum4linux"],
  ["389 / 636", "LDAP — anonymous bind, directory enum"],
  ["1433", "MSSQL — default creds, xp_cmdshell"],
  ["3306", "MySQL — default creds, UDF escalation"],
  ["3389", "RDP — brute force, BlueKeep-era checks"],
  ["5432", "PostgreSQL — default creds, COPY escalation"],
  ["6379", "Redis — often unauthenticated; check first"],
  ["8080 / 8443", "Alt HTTP — admin panels, Tomcat, Jenkins"],
  ["27017", "MongoDB — unauthenticated instances are common"],
];

export const CHECKLIST: string[] = [
  "Written authorisation in hand, with named in-scope hosts / URLs and explicit exclusions",
  "Testing window and rate limits agreed — no DoS or social engineering unless the scope says so",
  "Lab vs. live confirmed: VPN connected, target IPs double-checked against the scope document",
  "Kali VM updated (`sudo apt update && sudo apt full-upgrade`) and snapshotted so you can roll back",
  "Notes template open: one folder per target, timestamps on, terminal logging on (`script` or tee)",
  "Evidence storage ready and encrypted; know where screenshots and pcaps will land",
  "Out-of-band contact for the client / lab owner if something breaks",
  "Cleanup list started: accounts created, files uploaded, shells left — everything comes off at the end",
  "Rehearsed in a lab first: every technique on the plan has been run end-to-end against a legal target from the Labs tab (PortSwigger, TryHackMe, HTB, or a local DVWA / Juice Shop) before it touches a live system",
];

export interface Source {
  title: string;
  body: string;
  linkLabel: string;
  url: string;
}

export const SOURCES: Source[] = [
  {
    title: "OWASP",
    body: "Top 10, the Web Security Testing Guide (WSTG), and Cheat Sheet Series — the backbone of web app testing.",
    linkLabel: "OWASP Top 10",
    url: "https://owasp.org/www-project-top-ten/",
  },
  {
    title: "OWASP WSTG",
    body: "Step-by-step test cases for every web vulnerability class, from information gathering to business logic.",
    linkLabel: "Testing Guide",
    url: "https://owasp.org/www-project-web-security-testing-guide/",
  },
  {
    title: "Payloads All The Things",
    body: "The community payload and bypass collection — XSS, SQLi, SSRF, XXE, upload, JWT and dozens more.",
    linkLabel: "GitHub repository",
    url: "https://github.com/swisskyrepo/PayloadsAllTheThings",
  },
  {
    title: "OSSTMM — ISECOM",
    body: "The Open Source Security Testing Methodology Manual: operational security testing with measurable results.",
    linkLabel: "OSSTMM 3 (PDF)",
    url: "https://www.isecom.org/OSSTMM.3.pdf",
  },
  {
    title: "Kali Linux",
    body: "Official docs, tool catalogue and training from Offensive Security's penetration testing distribution.",
    linkLabel: "Kali documentation",
    url: "https://www.kali.org/docs/",
  },
  {
    title: "Debian",
    body: "The base under Kali: the Debian Administrator's Handbook and package references for the underlying system.",
    linkLabel: "Debian Handbook",
    url: "https://www.debian.org/doc/manuals/debian-handbook/",
  },
  {
    title: "HackTricks",
    body: "A vast, practical wiki of exploitation techniques for networks, web, AD, cloud and privilege escalation.",
    linkLabel: "book.hacktricks.xyz",
    url: "https://book.hacktricks.xyz/",
  },
  {
    title: "GTFOBins",
    body: "Unix binaries that can bypass local security restrictions — the privilege-escalation lookup for Linux.",
    linkLabel: "gtfobins.github.io",
    url: "https://gtfobins.github.io/",
  },
  {
    title: "Google Cybersecurity Certificate — Coursera",
    body: "The 8-course Google Cybersecurity Professional Certificate (Courses 1–5 in the quiz).",
    linkLabel: "Course on Coursera",
    url: "https://www.coursera.org/professional-certificates/google-cybersecurity",
  },
  {
    title: "PortSwigger Web Security Academy",
    body: "Free interactive labs for every web vulnerability class — the hands-on pair to the OWASP and Payloads sections.",
    linkLabel: "All labs",
    url: "https://portswigger.net/web-security/all-labs",
  },
  {
    title: "TryHackMe",
    body: "Guided rooms and learning paths, from Pre Security to the Jr Penetration Tester path — the lab behind the Methodology section.",
    linkLabel: "Free rooms",
    url: "https://tryhackme.com/free-rooms",
  },
  {
    title: "Hack The Box — Academy & Labs",
    body: "Academy modules for structured learning; Labs and Starting Point machines for unguided practice, one service at a time.",
    linkLabel: "HTB Academy",
    url: "https://academy.hackthebox.com",
  },
  {
    title: "OverTheWire",
    body: "Free wargames — Bandit for Linux fluency, Natas for web, Krypton for cryptography.",
    linkLabel: "Bandit wargame",
    url: "https://overthewire.org/wargames/bandit/",
  },
];

export interface CourseCard {
  cnum: string;
  title: string;
  body: string;
  links?: LabLink[];
}

export const COURSE_CARDS: CourseCard[] = [
  {
    cnum: "Course 1 · Q1",
    title: "Foundations of Cybersecurity",
    body: "CIA triad, separation of duties, non-repudiation, principle of least privilege, defense in depth, ethical disclosure, compliance & regulations (PCI DSS, HIPAA, GDPR, SOX, ISO/IEC 27001), NIST Risk Management Framework (RMF), and hybrid cryptography.",
  },
  {
    cnum: "Course 2 · Q2",
    title: "Play It Safe: Manage Security Risks",
    body: "Assets, vulnerabilities and threats; risk metrics (ALE, ARO, EF, RPO, RTO); risk treatment (mitigation, acceptance, transference, avoidance); administrative / technical / physical controls; NIST CSF functions (Identify, Protect, Detect, Respond, Recover); SIEM alert tuning and SOAR automation.",
  },
  {
    cnum: "Course 3 · Q3",
    title: "Connect and Protect: Networks and Network Security",
    body: "Protocols & ports (SSH 22, SFTP 22, SMTP 25/587, DNS 53, DHCP 67/68, HTTP 80, NTP 123, SNMP 161/162, LDAP 389/636, HTTPS 443, IMAPS 993, RDP 3389), OSI Layer 2 switching attacks, ARP, stateful firewall inspection, forward proxies, DMZ segmentation, and Port Address Translation (PAT).",
  },
  {
    cnum: "Course 4 · Q4",
    title: "Tools of the Trade: Linux and SQL",
    body: "Linux CLI (`ls -la`, `chmod`, `chown -R`, `grep`, `mkdir && cd`, piping `|`, `wc -l`, `kill -9`, `tail -f`, `find`, `head`, `cut`) and SQL (`SELECT`, `WHERE`, `GROUP BY`/`HAVING`, `INNER JOIN`, `LEFT JOIN`, `ORDER BY DESC`/`LIMIT`, `IS NULL`, `LIKE`).",
  },
  {
    cnum: "Course 5 · Q5",
    title: "Assets, Threats, and Vulnerabilities",
    body: "Social engineering (phishing, spear phishing, smishing, watering hole, typosquatting, evil twin), web vulnerabilities (IDOR, Reflected XSS, Stored XSS, CSRF, directory traversal), malware & delivery (Trojan, dropper, rootkit, supply chain attack), credential stuffing, Pass-the-Hash, MITRE ATT&CK privilege escalation, and CVSS v3.1 scoring.",
  },
];

export const COURSE_LAB_CARDS: CourseCard[] = [
  {
    cnum: "Course 1 · Lab",
    title: "Foundations — TryHackMe Pre Security",
    body: "CIA triad, least privilege and defense in depth as guided rooms, before any attacking.",
    links: [["TryHackMe — Beginner Path", "https://tryhackme.com/beginner-path"]],
  },
  {
    cnum: "Course 2 · Lab",
    title: "Risk — TryHackMe & HTB Academy",
    body: "Risk, controls and SOC-style rooms: work alerts and control types in practice, not just ALE / RPO definitions.",
    links: [
      ["TryHackMe — free rooms", "https://tryhackme.com/free-rooms"],
      ["HTB Academy", "https://academy.hackthebox.com"],
    ],
  },
  {
    cnum: "Course 3 · Lab",
    title: "Networks — ports in your hands",
    body: "TryHackMe networking rooms for DNS, DHCP, PAT and firewalls, then HTB Starting Point to meet the ports live: FTP, SMB, Redis, RDP, MySQL.",
    links: [
      ["TryHackMe — free rooms", "https://tryhackme.com/free-rooms"],
      ["HTB — Starting Point", "https://hackthebox.com/"],
    ],
  },
  {
    cnum: "Course 4 · Lab",
    title: "Linux & SQL — Bandit + SQLi labs",
    body: "Bandit's 34 levels are `ls`, `grep`, `find`, `cut` and piping under pressure; PortSwigger's SQL injection labs and DVWA's SQLi module make SELECT / WHERE / UNION physical.",
    links: [
      ["OverTheWire — Bandit", "https://overthewire.org/wargames/bandit/"],
      ["PortSwigger — SQLi labs", "https://portswigger.net/web-security/sql-injection"],
      ["picoCTF gym", "https://picoctf.org"],
    ],
  },
  {
    cnum: "Course 5 · Lab",
    title: "Assets, Threats & Vulnerabilities — web labs",
    body: "IDOR, XSS, CSRF and traversal in PortSwigger Academy and Juice Shop; Pass-the-Hash and lateral movement in HTB Academy's Windows / AD modules.",
    links: [
      ["PortSwigger — all labs", "https://portswigger.net/web-security/all-labs"],
      ["Juice Shop", "https://owasp.org/projects/juice-shop"],
      ["HTB Academy", "https://academy.hackthebox.com"],
    ],
  },
];
