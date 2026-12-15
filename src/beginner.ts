// Beginner layer: plain-English explanations added 2026-12-15 redesign.
// Short, to the point. Existing reference content is unchanged; these
// lines sit above it so a newcomer knows what each thing is and why
// it matters before reading the detail.

import type { LabLink } from "./data";

export interface StartStep {
  n: string;
  title: string;
  learn: string;
  tab: string;
  tabLabel: string;
  links: LabLink[];
}

export const START_PATH: StartStep[] = [
  {
    n: "1",
    title: "The basics — what security is",
    learn:
      "Cybersecurity means protecting computers, accounts and data from people who should not have access. Learn the core ideas first: keeping data secret, unchanged, and available when needed.",
    tab: "cert-quiz",
    tabLabel: "Certificate Quiz — Courses 1–2",
    links: [["TryHackMe — Beginner Path", "https://tryhackme.com/beginner-path"]],
  },
  {
    n: "2",
    title: "How computers talk — networks",
    learn:
      "Every device has an address (IP). Programs listen on numbered doors called ports. Learn what an IP address, DNS (the internet's phone book) and common ports are.",
    tab: "ports",
    tabLabel: "Ports",
    links: [["TryHackMe — free rooms", "https://tryhackme.com/free-rooms"]],
  },
  {
    n: "3",
    title: "Linux — the tester's toolbox",
    learn:
      "Most security tools run on Linux and are typed as commands. Learn to move around files, read permissions, and search text. Kali Linux is a version of Linux with the tools pre-installed.",
    tab: "commands",
    tabLabel: "Command Shelf",
    links: [["OverTheWire — Bandit", "https://overthewire.org/wargames/bandit/"]],
  },
  {
    n: "4",
    title: "How websites work — then how they break",
    learn:
      "A browser asks a server for pages over HTTP. Most attacks trick the server into trusting input it should not. The OWASP Top 10 is the standard list of the most common website flaws.",
    tab: "owasp",
    tabLabel: "OWASP Top 10",
    links: [["PortSwigger — all labs", "https://portswigger.net/web-security/all-labs"]],
  },
  {
    n: "5",
    title: "Looking around — recon",
    learn:
      "Recon (reconnaissance) means finding out what is there before testing it: which hosts are live, which ports are open, what software is running. Nmap is the main tool for this.",
    tab: "library",
    tabLabel: "Library — search “Nmap”",
    links: [["Hack The Box — Starting Point", "https://hackthebox.com/"]],
  },
  {
    n: "6",
    title: "Testing properly — methodology",
    learn:
      "Penetration testing (pentesting) is breaking in on purpose, with written permission, to find holes before criminals do. A methodology is the agreed order of steps, from permission to report.",
    tab: "methodology",
    tabLabel: "Methodology",
    links: [["TryHackMe — Jr Penetration Tester path", "https://tryhackme.com/resources/blog/jr-penetration-tester-learning-path-rebuilt-for-2026"]],
  },
  {
    n: "7",
    title: "Practise every day — labs + quiz",
    learn:
      "Reading is not enough. Do one small lab, then one quiz round. Labs are safe, legal practice targets built to be attacked. Finishing a quiz round earns your day and builds the streak.",
    tab: "labs",
    tabLabel: "Labs",
    links: [["OWASP Juice Shop", "https://owasp.org/projects/juice-shop"]],
  },
];

export const GLOSSARY: [string, string][] = [
  ["Vulnerability", "A weakness in software or settings that could be used to break in."],
  ["Exploit", "Code or steps that use a vulnerability to gain access or cause harm."],
  ["Payload", "The code an attacker delivers, e.g. a script that runs in a victim's browser."],
  ["Recon", "Reconnaissance — gathering information about a target before testing it."],
  ["Enumeration", "Listing details in depth: users, shares, versions, open ports."],
  ["Port", "A numbered door on a computer; each service (web, email, SSH) uses its own."],
  ["Protocol", "The agreed language two computers use, e.g. HTTP for web pages."],
  ["IP address", "A device's network address, like a house number for data."],
  ["DNS", "The internet's phone book: turns names like example.com into IP addresses."],
  ["HTTP / HTTPS", "How browsers request pages. HTTPS is the encrypted, safer version."],
  ["Shell", "A command line on a computer. A reverse shell connects back to the tester."],
  ["Privilege escalation", "Going from a low-level account to admin/root control."],
  ["Hash", "A one-way fingerprint of a password. Cracking means guessing until fingerprints match."],
  ["Brute force", "Trying many passwords automatically until one works."],
  ["Scope", "The written list of what you are allowed to test. Outside scope = not allowed."],
  ["Lab", "A safe practice system built to be attacked legally."],
  ["CTF", "Capture The Flag — a game of security challenges; find the hidden flag text."],
  ["CVE", "A public ID number for a known vulnerability, e.g. CVE-2021-44228."],
  ["Patch", "An update that fixes a vulnerability."],
  ["Firewall", "A guard that allows or blocks network traffic by rules."],
  ["Authentication", "Proving who you are, usually with a password. Shortened to “auth”."],
  ["Authorisation", "What you are allowed to do once logged in. Different from authentication."],
  ["Encryption", "Scrambling data so only the right key can read it."],
  ["LLM", "Large Language Model — the AI behind chatbots. Prompt injection tricks it with crafted input."],
];

export const PLAIN_LIBRARY: Record<string, string> = {
  "OSSTMM 3 — ISECOM": "A rulebook for testing security in a measured, repeatable way.",
  "PTES — Penetration Testing Execution Standard": "The standard step-by-step plan for a pentest, from permission to report.",
  "OWASP WSTG": "A checklist of website tests. OWASP is the open group that publishes web security guidance.",
  "NIST SP 800-115": "The US government's guide to running security tests properly.",
  "A03 Injection — SQLi first moves": "Injection means sneaking commands into a form. SQLi targets the database behind a website.",
  "A01 Broken Access Control": "The site lets you see or change things that are not yours, e.g. by changing an ID number in the address.",
  "A07 Auth Failures": "Weak login, password reset or session handling lets attackers pretend to be someone else.",
  "XSS — Cross-Site Scripting": "Injecting a script into a page so it runs in other visitors' browsers.",
  "SSRF — Server-Side Request Forgery": "Tricking a server into fetching internal addresses it should never show you.",
  "XXE — XML External Entity": "Tricking an app that reads XML files into revealing local files.",
  "File Upload bypasses": "Uploading a harmful file (e.g. a shell) by disguising it as a harmless one.",
  "JWT attacks": "JWTs are login tokens. Weak signing lets you forge one and become another user.",
  "Command Injection": "Sneaking operating-system commands into a field, e.g. after a semicolon.",
  "Nmap — full TCP sweep": "Nmap scans a target to list every open port and what is running on it.",
  "Nmap — fast top ports first": "A quick scan of the most common ports when time is short.",
  "Subdomain enumeration": "Finding extra hostnames like admin.example.com — more doors to check.",
  "Directory & file discovery": "Guessing hidden page and folder names on a website from a wordlist.",
  "DNS zone transfer check": "Asking a name server to hand over its full list of hostnames. It should refuse.",
  "SMB enumeration": "SMB is Windows file sharing. Listing its shares and users often reveals openings.",
  "Burp Suite": "The main website-testing tool: it sits between browser and server so you can edit requests.",
  "Metasploit Framework": "A library of ready-made exploits. Check the version matches before using one.",
  "Reverse shell listener": "Waiting for a lab target to connect back and give you a command line.",
  "Hashcat — password cracking": "Guessing passwords offline by matching their hashes against a wordlist, fast.",
  "Hydra — online brute force": "Trying passwords against a live login. Slow and noisy — only where allowed.",
  "Wireshark / tcpdump": "Recording network traffic to see what is really being sent, including cleartext passwords.",
  "Kali housekeeping": "Keeping your Kali Linux toolbox updated and snapshotted so you can roll back.",
  "Find SUID binaries": "Programs that run as their owner (often root) — a classic route to full control.",
  "LinPEAS": "A script that checks a Linux box for common ways to become root.",
  "Debian package basics": "Kali is built on Debian Linux. These commands manage its software and services.",
  "Serve files to a target": "Sharing a file from your machine so a lab target can download it.",
  "OWASP Top 10 for LLM Applications 2025": "The ten biggest risks in AI chatbot apps, ranked. Start here for AI security.",
  "Microsoft Learn — AI security fundamentals": "Free beginner course on how AI systems are attacked and defended.",
  "Microsoft Learn — Implement security for AI": "The follow-on course: putting AI defences in place.",
  "Google Cloud — Introduction to Security in the World of AI": "Beginner course on AI threats and Google's SAIF defence framework.",
  "PortSwigger — Web LLM attacks": "Free hands-on labs for tricking AI chatbots in websites.",
  "AI in penetration testing": "Using AI to help with testing — and checking its work, because it can be wrong.",
  "Course 1 — Foundations of Cybersecurity": "The core ideas: protecting secrecy, accuracy and availability of data.",
  "Course 2 — Play It Safe: Manage Security Risks": "How organisations judge risk and choose defences.",
  "Course 3 — Connect and Protect: Networks": "How networks work and how to defend them: ports, firewalls, protocols.",
  "Course 4 — Tools of the Trade: Linux and SQL": "Linux commands and SQL, the language for asking databases questions.",
  "Course 5 — Assets, Threats, and Vulnerabilities": "Common attacks and weaknesses, from phishing to web flaws.",
  "Daily Quiz — how it works": "Five scenario questions per session, one per course. Play the Daily round for five fresh questions every day.",
};

export const PLAIN_OWASP: Record<string, string> = {
  "A01:2021": "You can reach pages or data that are not yours.",
  "A02:2021": "Sensitive data is not encrypted, or encrypted badly.",
  "A03:2021": "Typed input is run as a command or database query.",
  "A04:2021": "The design itself is flawed, e.g. prices can be changed at checkout.",
  "A05:2021": "Default passwords, error messages or features left switched on.",
  "A06:2021": "Old software with known, published holes.",
  "A07:2021": "Login and sessions are easy to bypass or steal.",
  "A08:2021": "Updates or data are trusted without checking they are genuine.",
  "A09:2021": "Attacks happen and nobody notices, because nothing is logged.",
  "A10:2021": "The server can be made to fetch internal addresses for you.",
};

export const PLAIN_COMMANDS: Record<string, string> = {
  "Host discovery": "Find which devices are switched on in a lab network.",
  "Full port scan": "Check every door on one target and note what answers.",
  "UDP top ports": "Check the other kind of port (UDP), where DNS and similar services hide.",
  "Web fingerprint": "Identify what software a website is running.",
  "Nikto web scan": "Automatic check for known website misconfigurations.",
  "WordPress scan": "List a WordPress site's plugins, themes and users.",
  "SMB shares": "List shared folders on a Windows target without logging in.",
  "Netcat banner grab": "Connect by hand and read the service's greeting, which often names its version.",
  "Search exploits": "Look for known exploits for the version you found.",
  "Update exploit DB": "Refresh that exploit list before a test.",
};

export const PLAIN_PORTS: Record<string, string> = {
  "21": "File transfer (FTP). Old and unencrypted — passwords travel in plain text.",
  "22": "Secure remote login (SSH). The safe way to control a Linux box.",
  "25 / 587": "Sending email (SMTP).",
  "53": "DNS — turns names into IP addresses.",
  "80 / 443": "Websites. 443 is HTTPS, the encrypted version.",
  "139 / 445": "Windows file sharing (SMB).",
  "389 / 636": "Company directory of users (LDAP). 636 is encrypted.",
  "1433": "Microsoft SQL Server database.",
  "3306": "MySQL database.",
  "3389": "Remote Desktop (RDP) — controlling a Windows screen from afar.",
  "5432": "PostgreSQL database.",
  "6379": "Redis, a fast in-memory store. Often left with no password.",
  "8080 / 8443": "Websites on alternate ports — often admin panels.",
  "27017": "MongoDB database. Often left open by mistake.",
};

export const PLAIN_METHOD_STEPS: Record<string, string> = {
  "Pre-engagement": "Get written permission and agree exactly what may be tested.",
  "Intelligence gathering": "Learn about the target from public sources first.",
  "Threat modelling & scanning": "Scan for open ports and likely weak points; plan attack paths.",
  "Exploitation": "Prove a weakness works, gently, and write down every step.",
  "Post-exploitation": "See how far access could go — only as far as permission allows.",
  "Reporting": "Explain findings, risk and fixes so they can be acted on.",
};
