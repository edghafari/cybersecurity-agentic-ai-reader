import crypto from 'crypto';
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const NOTEBOOKS_DIR = path.join(ROOT, 'notebooks');

const GITHUB_REPO = 'edghafari/cybersecurity-agentic-ai-reader';
const GITHUB_BRANCH = 'main';
const PDF_FILENAME = 'Principles_of_Cybersecurity_Agentic_AI_2026.pdf';
const CHEAT_SHEET_PDF = 'Cybersecurity_Agentic_AI_Cheat_Sheet.pdf';
const SCHEDULE_PDF = 'EMSE6540_Course_Schedule_Spring_2027.pdf';
const TABLETOP_PDF = 'Cybersecurity_Agentic_AI_Tabletop_Exercises.pdf';
const LABS_ZIP = 'Cybersecurity_Agentic_AI_Labs.zip';
const COVER_FILENAME = 'cover.jpg';
const VIDEO_COVER_FILENAME = 'cyber-ai-video-cover.jpg';
const YOUTUBE_PLAYLIST_ID = 'PLCn46866c32s';
const YOUTUBE_PLAYLIST_URL = `https://www.youtube.com/playlist?list=${YOUTUBE_PLAYLIST_ID}`;

const CHAPTER_LABS = {
  ch06: {
    num: 1,
    part: 'Part II',
    file: 'Lab01_Ch06_Post_Quantum_Crypto_Benchmarks.ipynb',
    title: 'Post-Quantum Cryptography, AEAD Tamper Detection & Birthday Bounds',
    summary: 'Verify AES-256-GCM authenticated encryption tamper rejection, simulate birthday hash collision curves, and compare NIST FIPS 203/204 (ML-KEM / ML-DSA) vs. RSA/ECDSA key and signature sizes.',
    tags: ['AES-GCM', 'FIPS 203/204', 'PQC'],
  },
  ch08: {
    num: 2,
    part: 'Part II',
    file: 'Lab02_Ch08_PKI_SPIFFE_Cert_Chains.ipynb',
    title: 'X.509 Certificate Chains & Short-Lived SPIFFE Workload SVIDs',
    summary: 'Mint a local Root CA, Intermediate CA, and short-lived SPIFFE X.509-SVID workload certificates with cryptography, then test chain verification, expiry rejection, and revocation checks.',
    tags: ['PKI', 'X.509', 'SPIFFE/SPIRE'],
  },
  ch09: {
    num: 3,
    part: 'Part III',
    file: 'Lab03_Ch09_Agent_Identity_OAuth_Delegation.ipynb',
    title: 'Agent Identity, OAuth 2.0 Token Exchange & Privilege Intersection',
    summary: 'Implement RFC 8693-style delegated tokens for human-to-agent execution: enforce effective scope = Human ∩ Agent ∩ Intent and reject confused-deputy privilege escalation.',
    tags: ['NIST CAISI', 'OAuth 2.0', 'Least Agency'],
  },
  ch12: {
    num: 4,
    part: 'Part III',
    file: 'Lab04_Ch12_Zero_Trust_Policy_as_Code.ipynb',
    title: 'Zero Trust Policy-as-Code & External Agent Authorization Gateway',
    summary: 'Build a deterministic Policy Decision Point (PDP) outside the agent loop implementing MITRE ATLAS AML.M0037 controls: deny-by-default egress, spend caps, and blast-radius bounds.',
    tags: ['Zero Trust', 'AML.M0037', 'PDP/PEP'],
  },
  ch18: {
    num: 5,
    part: 'Part IV',
    file: 'Lab05_Ch18_Model_Supply_Chain_Pickle_AIBOM.ipynb',
    title: 'Model Supply Chain Security: Pickle Opcode Scanning & AIBOM Verification',
    summary: 'Disassemble Python pickle opcodes to flag arbitrary code execution (GLOBAL/REDUCE), compare against safe tensor serialization, and verify cryptographic SHA-256 AI Bill of Materials (AIBOM) manifests.',
    tags: ['AIBOM', 'SSDF', 'Pickle Audit'],
  },
  ch20: {
    num: 6,
    part: 'Part V',
    file: 'Lab06_Ch20_Indirect_Prompt_Injection_RAG.ipynb',
    title: 'Indirect Prompt Injection & RAG Corpus Poisoning Defense',
    summary: 'Run the Chapter 20 10-document retrieval lab end-to-end: inject hidden adversary instructions into retrieved text, observe goal hijack, and harden with provenance tagging and instruction-data separation.',
    tags: ['OWASP LLM01', 'RAG Security', 'MITRE ATLAS'],
  },
  ch21: {
    num: 7,
    part: 'Part V',
    file: 'Lab07_Ch21_MCP_Tool_Poisoning_Authority_Controls.ipynb',
    title: 'MCP Tool Poisoning (ASI04), Rug-Pull Detection & A2A Agent Cards',
    summary: 'Simulate an MCP tool descriptor rug-pull and covert parameter exfiltration, detect schema drift via SHA-256 pinning, and verify signed A2A Agent Cards before multi-agent delegation.',
    tags: ['OWASP ASI04', 'MCP', 'A2A Protocol'],
  },
  ch23: {
    num: 8,
    part: 'Part VI',
    file: 'Lab08_Ch23_Agentic_SOC_Scope_Drift_C2.ipynb',
    title: 'Agentic SOC Analytics: Detecting Scope Drift & Living-off-AI-APIs C2',
    summary: 'Analyze simulated SOC telemetry to detect abnormal agent tool-call fan-out, authority expansion, and SesameOp-style (AML.CS0042) periodic AI-API command-and-control beaconing.',
    tags: ['Agentic SOC', 'AML.CS0042', 'Scope Drift'],
  },
  ch25: {
    num: 9,
    part: 'Part VI',
    file: 'Lab09_Ch25_Agent_Tool_Call_Forensics.ipynb',
    title: 'Tamper-Evident Agent Audit Logs & Incident Timeline Reconstruction',
    summary: 'Build an append-only SHA-256 hash-chained tool-call ledger, simulate log tampering during an agent compromise, detect broken links automatically, and reconstruct the forensic kill chain.',
    tags: ['Forensics', 'Hash Chain', 'Chain of Custody'],
  },
  ch27: {
    num: 10,
    part: 'Part VII',
    file: 'Lab10_Ch27_Quantitative_Cyber_Risk_FAIR_MonteCarlo.ipynb',
    title: 'Quantitative Cyber Risk: FAIR Monte Carlo, Compound Breach & Base Rates',
    summary: 'Run 10,000-trial FAIR Annualized Loss Expectancy (ALE) simulations, evaluate ROSI for security controls, compute compound exposure 1 − (1 − p)^n, and model SOC alert base-rate precision.',
    tags: ['FAIR', 'Monte Carlo', 'ROSI / Bayes'],
  },
};

function colabUrl(file) {
  return `https://colab.research.google.com/github/${GITHUB_REPO}/blob/${GITHUB_BRANCH}/notebooks/${encodeURIComponent(file)}`;
}
function githubNotebookUrl(file) {
  return `https://github.com/${GITHUB_REPO}/blob/${GITHUB_BRANCH}/notebooks/${encodeURIComponent(file)}`;
}

const CHAPTER_VIDEOS = {
  ch01: { id: 'WonhWan23R4', index: 26, duration: '4:42', title: 'The Risk Triad and the Agentic Shift' },
  ch02: { id: 'RKlbN-cuMco', index: 25, duration: '8:18', title: 'The Architecture of Trust: Adapting Formal Security Models' },
  ch03: { id: 'tqip43Xa66w', index: 29, duration: '8:01', title: 'Securing the Agentic Architecture: Trust Boundaries' },
  ch04: { id: 'AomVpHmDYhU', index: 20, duration: '5:22', title: 'The Accountability Chain: Governing AI and Human Risk' },
  ch05: { id: '2KYCO8UOAQo', index: 16, duration: '4:35', title: 'The Anatomy of a Perfect Deepfake Attack' },
  ch06: { id: 'hSCHFd9knU0', index: 28, duration: '7:52', title: 'Architecting the 2026 Cryptographic Stack' },
  ch07: { id: 'Dxf23FQ7VHE', index: 21, duration: '7:24', title: 'The Implementation Gap: Why Unbroken Ciphers Fail' },
  ch08: { id: 'Ww2GpjEKM4M', index: 27, duration: '7:35', title: 'The Architecture of Machine Trust: PKI and the Agentic Horizon' },
  ch09: { id: '5M6iwcTLPfk', index: 18, duration: '5:25', title: 'Architecting Identity: From Human SSO to Agentic AI' },
  ch10: { id: 'Nnv0JY73j8E', index: 23, duration: '8:45', title: 'Architecture of Denial: The Physics of AI Security' },
  ch11: { id: 'uA6DwJz7XCg', index: 30, duration: '7:08', title: 'Architecting the Zero Trust Agentic Network' },
  ch12: { id: '9D5CdWyLYGY', index: 19, duration: '4:45', title: 'The Blast Radius' },
  ch13: { id: 'IwpdrwLt9q4', index: 22, duration: '4:43', title: 'The Anatomy of a Side Door Hack' },
  ch14: { id: 'POKDI2jQ9RA', index: 24, duration: '5:52', title: 'Correcting the Professional Misconception: Why Containers Fail' },
  ch15: { id: '5HZP-D_zgOU', index: 17, duration: '9:17', title: 'Architecture of Trust: From Silicon to AI Agents' },
  ch16: { id: 'vhTg53zL3aM', index: 1, duration: '4:31', title: 'The Anatomy of an Intrusion' },
  ch17: { id: '9BxcGdboDyU', index: 9, duration: '4:54', title: 'The Spatial Collapse' },
  ch18: { id: 'O6isP9cLx8g', index: 8, duration: '8:14', title: 'Architecting the Provenance Imperative' },
  ch19: { id: '7-m-N4j5raY', index: 11, duration: '7:51', title: 'The Calculus of Containment: Vulnerability in the Agentic Age' },
  ch20: { id: 'oOyHmrE4nuQ', index: 5, duration: '6:23', title: 'Bounding the Blast Radius: The Architecture of Agentic Security' },
  ch21: { id: 'vfcwAa_Tx3U', index: 2, duration: '8:13', title: 'Architecting the Agentic SOC' },
  ch22: { id: '2EdmMsb93RY', index: 13, duration: '6:41', title: 'The Mathematics of Alert Fatigue' },
  ch23: { id: 'eYL0ZU0XhCA', index: 6, duration: '8:20', title: 'Governing the Agentic SOC' },
  ch24: { id: 'uBojzC_Nwf4', index: 4, duration: '6:30', title: 'Why "Pulling the Plug" No Longer Stops a Hack' },
  ch25: { id: '6x04wFZW0TE', index: 12, duration: '5:51', title: 'Preserving the Ephemeral: Digital Forensics in the Age of Agentic AI' },
  ch26: { id: 'X_5r0G6SwGg', index: 7, duration: '3:51', title: 'The Anatomy of a Global Outage: Architecting True Resilience' },
  ch27: { id: '7MiQmfCNHaQ', index: 10, duration: '7:35', title: 'Architecting Resilience: The Bow Tie Model' },
  ch28: { id: 'vX1MJ9QSuf8', index: 3, duration: '4:40', title: 'The Triangle of Governance: Law, Regulation, and Ethics' },
  ch29: { id: '0FBHj2C3p_k', index: 15, duration: '6:31', title: 'Architecting Privacy: From Legal Mandates to Cryptographic Limits' },
  ch30: { id: '1vJmidA_jGc', index: 14, duration: '4:17', title: 'How to Govern Software That Refuses to Sit Still' },
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function copyDirSync(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirSync(s, d);
    else fs.copyFileSync(s, d);
  }
}

function fileHash(p) {
  return crypto.createHash('md5').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
}

function parseAnswerKeys(book) {
  const map = new Map();
  const appC = book.chapters.find((c) => c.slug === 'appendix-c');
  if (!appC) return map;
  let curChap = null;
  let bucket = [];
  const flush = () => {
    if (curChap !== null && bucket.length >= 5) {
      const mcqs = bucket.slice(0, 4).map((b) => {
        const txt = (b.text || '').trim();
        const m = txt.match(/^([ABCD])\.\s*/);
        const answer = m ? m[1] : 'A';
        const explHtml = (b.html || '').replace(/^(?:<[^>]+>)*\s*[ABCD]\.\s*/, '').trim();
        return { answer, html: explHtml, text: txt.replace(/^[ABCD]\.\s*/, '') };
      });
      const wBlock = bucket[4];
      const workHtml = (wBlock.html || '').replace(/^(?:<[^>]+>)*\s*Work it out\.\s*(?:<\/[^>]+>)?\s*/i, '').trim();
      map.set(curChap, { mcqs, workHtml, workText: (wBlock.text || '').trim() });
    }
    bucket = [];
  };
  for (const b of appC.blocks) {
    const t = (b.text || '').trim();
    const m = t.match(/^Chapter\s+(\d+)$/);
    if (m) {
      flush();
      curChap = Number(m[1]);
    } else if (curChap !== null) {
      bucket.push(b);
    }
  }
  flush();
  return map;
}

function renderSingleBlock(b, imgPrefix, { isPrint = false, tableId = '' } = {}) {
  if (b.type === 'h2') return `<h2 id="${escapeHtml(b.id)}">${escapeHtml(b.text)}</h2>`;
  if (b.type === 'h3') return `<h3 id="${escapeHtml(b.id)}">${escapeHtml(b.text)}</h3>`;
  if (b.type === 'p') return `<p>${b.html}</p>`;
  if (b.type === 'code') return `<pre class="chapter-code-block"><code>${b.html}</code></pre>`;
  if (b.type === 'figure') {
    const lazyAttr = isPrint ? '' : ' loading="lazy"';
    return `<figure class="reader-figure">
  <img src="${imgPrefix}${escapeHtml(b.src)}" alt="${escapeHtml(b.caption || 'Book figure')}"${lazyAttr}>
  ${b.caption ? `<figcaption>${escapeHtml(b.caption)}</figcaption>` : ''}
</figure>`;
  }
  if (b.type === 'table' && b.rows?.length) {
    const [head, ...rest] = b.rows;
    const thead = `<thead><tr>${head.map((c) => `<th>${c}</th>`).join('')}</tr></thead>`;
    const tbody = `<tbody>${rest.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
    const idAttr = tableId ? ` id="${escapeHtml(tableId)}"` : '';
    return `<div class="table-scroll"><table class="reader-table"${idAttr}>${thead}${tbody}</table></div>`;
  }
  return '';
}

function renderBlocks(blocks, imgPrefix, { isPrint = false } = {}) {
  return blocks.map((b) => renderSingleBlock(b, imgPrefix, { isPrint })).join('\n');
}

function renderChapterBody(ch, answerKey, imgPrefix) {
  // Special live filter toolbar for Appendix D (Glossary)
  if (ch.slug === 'appendix-d') {
    const tableBlock = ch.blocks.find((b) => b.type === 'table' && b.rows?.length);
    const termCount = tableBlock ? tableBlock.rows.length - 1 : 0;
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const alphaBtns =
      `<button type="button" class="glossary-alpha-btn is-active" data-glossary-letter="ALL">All</button>` +
      letters.map((l) => `<button type="button" class="glossary-alpha-btn" data-glossary-letter="${l}">${l}</button>`).join('');
    const toolbar = `<div class="glossary-toolbar no-print" role="search" aria-label="Filter glossary terms">
  <div class="glossary-search-row">
    <input type="search" id="glossary-filter" class="glossary-filter-input" placeholder="Filter ${termCount} cybersecurity &amp; agentic AI terms (e.g., MCP, PQC, ATLAS, SPIFFE, FAIR)…" autocomplete="off" spellcheck="false">
    <span class="glossary-count" id="glossary-count">Showing ${termCount} of ${termCount} terms</span>
  </div>
  <div class="glossary-alpha-bar" role="group" aria-label="Filter by starting letter">${alphaBtns}</div>
</div>`;
    return (
      toolbar +
      '\n' +
      ch.blocks
        .map((b) => renderSingleBlock(b, imgPrefix, { tableId: b.type === 'table' ? 'glossary-table' : '' }))
        .join('\n')
    );
  }

  // Interactive 4-MCQ Practice Quiz + Collapsible Work-It-Out Reveal for Chapters 1–30
  if (!ch.isAppendix && answerKey && answerKey.mcqs?.length === 4) {
    const pIdx = ch.blocks.findIndex((b) => (b.type === 'h2' || b.type === 'h3') && /Practice\b/.test(b.text || ''));
    if (pIdx !== -1 && ch.blocks.length >= pIdx + 29) {
      const beforePractice = ch.blocks.slice(0, pIdx + 2); // through "Key terms."
      const tail = ch.blocks.slice(pIdx + 1); // tail[0]=Key terms, tail[1]=Check your understanding, tail[2..21]=4x5 MCQs, tail[22]=Work it out, tail[23]=prob, tail[24]=Discuss, tail[25..27]=discuss+lab
      const mcqBlocks = tail.slice(2, 22);
      const workProblem = tail[23];
      const discussAndLab = tail.slice(24);
      const letters = ['A', 'B', 'C', 'D'];

      const questionsHtml = [0, 1, 2, 3]
        .map((qi) => {
          const qPrompt = mcqBlocks[qi * 5];
          const opts = mcqBlocks.slice(qi * 5 + 1, qi * 5 + 5);
          const key = answerKey.mcqs[qi];
          const optsHtml = opts
            .map((ob, oi) => {
              const ltr = letters[oi];
              return `<label class="quiz-opt" data-opt="${ltr}">
            <input type="radio" name="q-${ch.slug}-${qi}" value="${ltr}">
            <span class="quiz-opt-letter" aria-hidden="true">${ltr}</span>
            <span class="quiz-opt-text">${ob.html}</span>
          </label>`;
            })
            .join('\n');
          return `<fieldset class="quiz-q-card" data-q-idx="${qi}" data-answer="${key.answer}">
        <legend class="quiz-q-prompt"><span class="quiz-q-num">Q${qi + 1}</span><span>${qPrompt.html}</span></legend>
        <div class="quiz-opts">${optsHtml}</div>
        <div class="quiz-feedback" aria-live="polite" hidden>
          <span class="quiz-fb-badge"></span>
          <span class="quiz-fb-text">${key.html}</span>
        </div>
      </fieldset>`;
        })
        .join('\n');

      const quizSectionHtml = `<section class="chapter-quiz-card" id="chapter-quiz" data-quiz-slug="${ch.slug}" data-quiz-part="${escapeHtml(ch.partId || '')}" aria-labelledby="quiz-heading-${ch.slug}">
  <div class="quiz-header">
    <div class="quiz-header-main">
      <span class="quiz-badge">Interactive Self-Check</span>
      <h3 class="quiz-title" id="quiz-heading-${ch.slug}">Check Your Understanding</h3>
    </div>
    <div class="quiz-header-actions">
      <span class="quiz-score-pill" id="quiz-score-pill">0 / 4 answered</span>
      <button type="button" class="quiz-reset-btn no-print" data-quiz-reset>Reset</button>
    </div>
  </div>
  <div class="quiz-body">${questionsHtml}</div>
</section>`;

      const workSectionHtml = `<div class="work-it-out-box" id="work-it-out">
  <div class="work-it-out-label">Work It Out · Quantitative Exercise</div>
  <p class="work-it-out-prompt">${workProblem.html}</p>
  <details class="work-solution-reveal">
    <summary class="work-solution-summary">Show Worked Solution</summary>
    <div class="work-solution-body"><p>${answerKey.workHtml}</p></div>
  </details>
</div>`;

      return [
        renderBlocks(beforePractice, imgPrefix),
        quizSectionHtml,
        workSectionHtml,
        renderBlocks(discussAndLab, imgPrefix),
      ].join('\n');
    }
  }

  return renderBlocks(ch.blocks, imgPrefix);
}

function buildSidebar(book, activeSlug, rootPrefix) {
  const chMap = new Map(book.chapters.map((c) => [c.slug, c]));
  const totalCount = book.chapters.length;

  const chapterItems = book.chapters
    .map((c) => {
      const isCur = activeSlug === c.slug;
      const numLabel = c.isAppendix ? c.label : String(c.chapNum).padStart(2, '0');
      return `<li>
        <a class="nav-item-link${isCur ? ' is-current' : ''}" data-nav-slug="${c.slug}" href="${rootPrefix}chapters/${c.slug}.html">
          <span class="nav-item-num">${escapeHtml(numLabel)}</span>
          <span class="nav-item-title">${escapeHtml(c.title)}</span>
          <span class="nav-check" aria-hidden="true">✓</span>
        </a>
      </li>`;
    })
    .join('\n');

  const partGroups = book.parts
    .map((pt) => {
      const items = pt.chapters
        .map((n) => {
          const slug = `ch${String(n).padStart(2, '0')}`;
          const c = chMap.get(slug);
          if (!c) return '';
          const isCur = activeSlug === c.slug;
          return `<li>
            <a class="nav-item-link${isCur ? ' is-current' : ''}" data-nav-slug="${c.slug}" href="${rootPrefix}chapters/${c.slug}.html">
              <span class="nav-item-num">${String(c.chapNum).padStart(2, '0')}</span>
              <span class="nav-item-title">${escapeHtml(c.title)}</span>
              <span class="nav-check" aria-hidden="true">✓</span>
            </a>
          </li>`;
        })
        .join('\n');
      return `<div class="nav-group-label">Part ${pt.num} · ${escapeHtml(pt.title)}</div><ul class="nav-list">${items}</ul>`;
    })
    .join('\n');

  const backMatter = book.chapters
    .filter((c) => c.isAppendix)
    .map((c) => {
      const isCur = activeSlug === c.slug;
      return `<li>
        <a class="nav-item-link${isCur ? ' is-current' : ''}" data-nav-slug="${c.slug}" href="${rootPrefix}chapters/${c.slug}.html">
          <span class="nav-item-num">${escapeHtml(c.label)}</span>
          <span class="nav-item-title">${escapeHtml(c.title)}</span>
          <span class="nav-check" aria-hidden="true">✓</span>
        </a>
      </li>`;
    })
    .join('\n');

  return `<aside class="sidebar" id="site-sidebar" aria-label="Book navigation">
  <a class="nav-item-link${activeSlug === 'home' ? ' is-current' : ''}" href="${rootPrefix}index.html">
    <span class="nav-item-num">⌂</span>
    <span class="nav-item-title">Book Overview &amp; Contents</span>
  </a>
  <a class="nav-item-link" href="${rootPrefix}index.html#mastery-dashboard">
    <span class="nav-item-num">◎</span>
    <span class="nav-item-title">Mastery Dashboard (120 MCQs)</span>
  </a>
  <a class="nav-item-link" href="${rootPrefix}index.html#labs-directory">
    <span class="nav-item-num">⌘</span>
    <span class="nav-item-title">Colab Security Labs (10)</span>
  </a>
  <a class="nav-item-link${activeSlug === 'pdf-builder' ? ' is-current' : ''}" href="${rootPrefix}pdf-builder.html">
    <span class="nav-item-num">⎙</span>
    <span class="nav-item-title">Create Custom PDF</span>
  </a>

  <div class="sidebar-progress">
    <div class="sidebar-progress-top">
      <span>Reading Progress</span>
      <span id="sidebar-progress-text">0 / ${totalCount} read</span>
    </div>
    <div class="sidebar-progress-bar">
      <div class="sidebar-progress-fill" id="sidebar-progress-fill"></div>
    </div>
  </div>

  <div class="nav-mode-tabs" role="tablist" aria-label="Navigation grouping">
    <button type="button" class="nav-mode-tab is-active" role="tab" aria-selected="true" data-nav-tab="parts">7 Parts</button>
    <button type="button" class="nav-mode-tab" role="tab" aria-selected="false" data-nav-tab="chapters">All Chapters</button>
  </div>

  <nav id="nav-panel-parts" aria-label="Parts list">
    ${partGroups}
    <div class="nav-group-label">Front &amp; Reference Matter</div>
    <ul class="nav-list">${backMatter}</ul>
  </nav>

  <nav id="nav-panel-chapters" class="hidden-panel" aria-label="All chapters list">
    <ul class="nav-list">${chapterItems}</ul>
  </nav>
</aside>
<div class="sidebar-scrim" id="sidebar-scrim"></div>`;
}

function buildHeader(rootPrefix, crumbLabel) {
  return `<div class="read-progress-track"><div class="read-progress-bar" id="read-progress-bar"></div></div>
<header class="site-header">
  <div class="header-left">
    <button type="button" class="icon-btn mobile-menu-btn" id="mobile-menu-btn" aria-label="Toggle chapter menu" aria-expanded="false">☰</button>
    <a class="brand-link" href="${rootPrefix}index.html">
      <span class="brand-monogram" aria-hidden="true">AI</span>
      <span class="brand-text">
        <span class="brand-course">Cybersecurity &amp; Agentic AI</span>
        <span class="brand-school">Dr. Edward H. Ghafari</span>
      </span>
    </a>
    ${crumbLabel ? `<div class="header-crumb"><span class="header-crumb-sep">/</span><span class="header-crumb-current">${escapeHtml(crumbLabel)}</span></div>` : ''}
  </div>

  <div class="header-actions">
    <button type="button" class="icon-btn search-trigger" data-open-search aria-label="Search book">
      <span class="search-trigger-label"><span aria-hidden="true">⌕</span><span class="search-trigger-text">Search book…</span></span>
      <span class="kbd-hint">⌘K</span>
    </button>
    <button type="button" class="icon-btn" data-open-bookmarks title="Saved Bookmarks" aria-label="Open bookmarks">★</button>
    <button type="button" class="icon-btn" data-open-settings title="Reading Preferences" aria-label="Open reading settings">Aa</button>
    <button type="button" class="icon-btn" data-theme-toggle title="Toggle light/dark theme" aria-label="Toggle theme"><span class="theme-icon">☾</span></button>
    <a class="icon-btn" href="${rootPrefix}pdf-builder.html" title="Create Custom PDF by Chapter or Part">⎙ <span class="pdf-label">Create PDF</span></a>
    <a class="icon-btn pdf-btn" href="${rootPrefix}assets/${PDF_FILENAME}" download title="Download Complete Book PDF">
      <span aria-hidden="true">↓</span><span class="pdf-label">Full PDF</span>
    </a>
  </div>
</header>`;
}

function buildModals(totalChapters) {
  return `<div class="modal-backdrop" id="search-modal" role="dialog" aria-modal="true" aria-label="Search book">
  <div class="modal-panel">
    <div class="search-input-wrap">
      <span aria-hidden="true">⌕</span>
      <input type="search" id="search-input" class="search-input" placeholder="Search 30 chapters, 83 figures, Agentic AI, MCP, Zero Trust, PQC…" autocomplete="off" spellcheck="false">
      <button type="button" class="icon-btn" data-close-modal aria-label="Close search">Esc</button>
    </div>
    <div class="search-results" id="search-results"></div>
    <div class="modal-footer">
      <span>Type to filter · Esc close</span>
      <span>30 Chapters + Appendices A–D · 83 Figures</span>
    </div>
  </div>
</div>

<div class="modal-backdrop" id="bookmarks-modal" role="dialog" aria-modal="true" aria-label="Bookmarks">
  <div class="modal-panel drawer-panel">
    <div class="drawer-header">
      <h3>Saved Bookmarks</h3>
      <button type="button" class="icon-btn" data-close-modal aria-label="Close bookmarks">✕</button>
    </div>
    <div class="drawer-body" id="bookmarks-list"></div>
  </div>
</div>

<div class="modal-backdrop" id="settings-modal" role="dialog" aria-modal="true" aria-label="Reading preferences">
  <div class="modal-panel drawer-panel">
    <div class="drawer-header">
      <h3>Reading Preferences</h3>
      <button type="button" class="icon-btn" data-close-modal aria-label="Close preferences">✕</button>
    </div>
    <div class="drawer-body">
      <div class="pref-row">
        <div><span class="pref-label">Text Size</span><span class="pref-sub">Adjust prose reading comfort</span></div>
        <div style="display:flex;gap:4px">
          <button type="button" class="icon-btn" data-font-size-btn="sm">A-</button>
          <button type="button" class="icon-btn" data-font-size-btn="md">A</button>
          <button type="button" class="icon-btn" data-font-size-btn="lg">A+</button>
        </div>
      </div>
      <div class="pref-row">
        <div><span class="pref-label">Reading Typeface</span><span class="pref-sub">Editorial serif or clean sans-serif</span></div>
        <div style="display:flex;gap:4px">
          <button type="button" class="icon-btn" data-font-family-btn="serif">Serif</button>
          <button type="button" class="icon-btn" data-font-family-btn="sans">Sans</button>
        </div>
      </div>
      <div class="pref-row">
        <div><span class="pref-label">Keyboard Shortcuts</span><span class="pref-sub"><kbd class="kbd-hint">⌘K</kbd> or <kbd class="kbd-hint">/</kbd> search · <kbd class="kbd-hint">Esc</kbd> close modal</span></div>
      </div>
    </div>
  </div>
</div>

<div class="lightbox-backdrop" id="figure-lightbox" role="dialog" aria-modal="true" aria-label="Figure viewer">
  <div class="lightbox-bar">
    <strong id="lightbox-title">Figure</strong>
    <div style="display:flex;gap:8px;align-items:center">
      <button type="button" class="lightbox-nav-btn" id="lightbox-prev">← Prev</button>
      <button type="button" class="lightbox-nav-btn" id="lightbox-next">Next →</button>
      <button type="button" class="lightbox-nav-btn" id="lightbox-close">✕ Close</button>
    </div>
  </div>
  <div class="lightbox-stage" id="lightbox-stage"><img id="lightbox-img" src="" alt=""></div>
  <div class="lightbox-caption" id="lightbox-caption"></div>
</div>`;
}

function buildShell({ title, description, rootPrefix, bodyAttrs, shellClass = '', crumbLabel, sidebarHtml, mainHtml, tocHtml = '', assetHashes, totalChapters }) {
  const faviconSvg = encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0B2545"/><rect x="3" y="3" width="58" height="58" rx="10" fill="none" stroke="#14B8A6" stroke-width="3"/><text x="32" y="42" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="26" fill="#FFFFFF">AI</text></svg>'
  );
  return `<!DOCTYPE html>
<html lang="en" data-root="${rootPrefix}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${faviconSvg}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;0,6..72,700;1,6..72,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${rootPrefix}assets/reader.css?v=${assetHashes.css}">
  <script>
    (function(){
      try {
        var t = localStorage.getItem('cyber_ai_theme');
        if (!t && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) t = 'dark';
        document.documentElement.setAttribute('data-theme', t || 'light');
        document.documentElement.setAttribute('data-font-size', localStorage.getItem('cyber_ai_font_size') || 'md');
        document.documentElement.setAttribute('data-font-family', localStorage.getItem('cyber_ai_font_family') || 'serif');
      } catch(e){}
    })();
  </script>
</head>
<body ${bodyAttrs} data-total-chapters="${totalChapters}">
  ${buildHeader(rootPrefix, crumbLabel)}
  <div class="app-shell${shellClass ? ' ' + shellClass : ''}">
    ${sidebarHtml}
    <main class="main-content" id="main-content">
      ${mainHtml}
      <footer class="site-footer">
        <span>Principles of Cybersecurity in the Age of Agentic AI · Revised Edition (January 2027)</span>
        <span>Dr. Edward H. Ghafari · Interactive Textbook Reader</span>
      </footer>
    </main>
    ${tocHtml}
  </div>
  ${buildModals(totalChapters)}
  <script src="${rootPrefix}assets/search-index.js?v=${assetHashes.idx}" defer></script>
  <script src="${rootPrefix}assets/reader.js?v=${assetHashes.js}" defer></script>
</body>
</html>`;
}

function buildHomePage(book, assetHashes) {
  const chMap = new Map(book.chapters.map((c) => [c.slug, c]));
  const totalWords = book.chapters.reduce((s, c) => s + c.wordCount, 0);
  const totalFigs = book.chapters.reduce((s, c) => s + c.figureCount, 0);
  const totalSecs = book.chapters.reduce((s, c) => s + c.sections.length, 0);
  const labEntries = Object.entries(CHAPTER_LABS);

  const partCards = book.parts
    .map((pt) => {
      const pills = pt.chapters
        .map((n) => {
          const slug = `ch${String(n).padStart(2, '0')}`;
          const c = chMap.get(slug);
          return c ? `<a class="lecture-ch-pill" href="./chapters/${slug}.html">Ch. ${n}: ${escapeHtml(c.title)}</a>` : '';
        })
        .join('');
      const chRange = pt.chapters.length > 1 ? `Ch. ${pt.chapters[0]}–${pt.chapters[pt.chapters.length - 1]}` : `Ch. ${pt.chapters[0]}`;
      return `<article class="lecture-card">
        <div class="lecture-card-top">
          <span class="lecture-num">Part ${pt.num}</span>
          <span class="lecture-chapters-badge">${chRange}</span>
        </div>
        <p class="lecture-desc"><strong>${escapeHtml(pt.title)}</strong></p>
        <div class="lecture-links">${pills}</div>
      </article>`;
    })
    .join('\n');

  const masteryPartRows = book.parts
    .map((pt) => {
      const slugs = pt.chapters.map((n) => `ch${String(n).padStart(2, '0')}`).join(',');
      const totalQ = pt.chapters.length * 4;
      return `<div class="mastery-part-row" data-mastery-part="${escapeHtml(pt.id)}" data-part-slugs="${slugs}" data-part-total="${totalQ}">
        <div class="mastery-part-top">
          <span class="mastery-part-name"><strong>Part ${pt.num}</strong> · ${escapeHtml(pt.title)}</span>
          <span class="mastery-part-score" data-part-score>0 / ${totalQ}</span>
        </div>
        <div class="mastery-bar-track"><div class="mastery-bar-fill" data-part-bar style="width:0%"></div></div>
      </div>`;
    })
    .join('\n');

  const labCardsHtml = labEntries
    .map(([slug, lab]) => {
      const c = chMap.get(slug);
      const chNum = c ? c.chapNum : '';
      const tagHtml = lab.tags.map((t) => `<span class="lab-tag">${escapeHtml(t)}</span>`).join('');
      return `<article class="lab-dir-card">
        <div class="lab-dir-top">
          <span class="lab-num-badge">Lab ${String(lab.num).padStart(2, '0')} · ${escapeHtml(lab.part)}</span>
          <span class="lab-ch-badge">Chapter ${chNum}</span>
        </div>
        <h3 class="lab-dir-title">${escapeHtml(lab.title)}</h3>
        <p class="lab-dir-desc">${escapeHtml(lab.summary)}</p>
        <div class="lab-tags">${tagHtml}</div>
        <div class="lab-dir-actions">
          <a class="lab-colab-btn" href="${colabUrl(lab.file)}" target="_blank" rel="noopener noreferrer">▶ Open in Colab ↗</a>
          <a class="lab-secondary-btn" href="./assets/notebooks/${encodeURIComponent(lab.file)}" download>↓ .ipynb</a>
          <a class="lab-secondary-btn" href="./chapters/${slug}.html">Read Ch. ${chNum} →</a>
        </div>
      </article>`;
    })
    .join('\n');

  const tocRows = book.chapters
    .map((c) => {
      const pt = book.parts.find((p) => p.id === c.partId);
      const partLbl = pt ? `Part ${pt.num}` : 'Reference';
      const video = CHAPTER_VIDEOS[c.slug];
      const lab = CHAPTER_LABS[c.slug];
      const videoLinkHtml = video
        ? `<br><a class="toc-video-link" href="./chapters/${c.slug}.html#chapter-video" title="Watch Chapter ${c.chapNum} video: ${escapeHtml(video.title)}">▶ ${escapeHtml(video.duration)} video</a>`
        : '';
      const labLinkHtml = lab
        ? ` · <a class="toc-lab-link" href="./chapters/${c.slug}.html#chapter-lab" title="Hands-on Python / Colab Lab ${lab.num}">⌘ Lab ${String(lab.num).padStart(2, '0')}</a>`
        : '';
      const quizLinkHtml = !c.isAppendix
        ? ` · <a class="toc-quiz-link" href="./chapters/${c.slug}.html#chapter-quiz" title="Interactive 4-question chapter self-check">✓ 4 MCQs</a>`
        : '';
      return `<tr>
        <td><strong>${escapeHtml(c.label)}</strong></td>
        <td><a class="toc-chapter-link" href="./chapters/${c.slug}.html">${escapeHtml(c.title)}</a></td>
        <td style="white-space:nowrap">${escapeHtml(partLbl)}</td>
        <td style="white-space:nowrap;font-family:var(--font-mono);font-size:0.8rem">${c.readingMinutes} min · ${c.figureCount} fig${quizLinkHtml}${videoLinkHtml}${labLinkHtml}</td>
      </tr>`;
    })
    .join('\n');

  const mainHtml = `<div class="home-container">
  <section class="book-hero-grid" aria-label="Book Cover and Actions">
    <img class="book-hero-cover" src="./assets/${COVER_FILENAME}" alt="Principles of Cybersecurity in the Age of Agentic AI — Book Cover">
    <div>
      <div class="book-hero-kicker">Graduate Textbook · Revised Edition · January 2027</div>
      <h1 class="book-hero-title">${escapeHtml(book.title)}</h1>
      <p class="book-hero-author">${escapeHtml(book.author)}</p>
      <p class="book-hero-desc">${escapeHtml(book.subtitle)}. Complete 30-chapter interactive edition featuring 120 graded self-check MCQs, 10 runnable Python/Google Colab security labs, 30 chapter video overviews, 83 zoomable figures, 3 capstone incident-response tabletop exercises, and full &amp; custom PDF exports.</p>
      <div class="hero-actions">
        <a class="btn-primary" href="./chapters/ch01.html">Start Reading Chapter 1 →</a>
        <a class="btn-ghost-light" href="#labs-directory">⌘ 10 Colab Security Labs</a>
        <a class="btn-ghost-light" href="${YOUTUBE_PLAYLIST_URL}" target="_blank" rel="noopener noreferrer">▶ Video Playlist (30)</a>
        <a class="btn-ghost-light" href="./assets/${PDF_FILENAME}" download>↓ Full Book PDF</a>
        <a class="btn-ghost-light" href="./pdf-builder.html">⎙ Custom PDF</a>
        <button type="button" class="btn-ghost-light" data-open-search>⌕ Search (⌘K)</button>
      </div>
    </div>
  </section>

  <section class="home-stats-strip" aria-label="Book statistics">
    <div class="stat-tile"><div class="stat-tile-num">30 + App.</div><div class="stat-tile-label">Chapters &amp; Appendices A–D</div></div>
    <div class="stat-tile"><div class="stat-tile-num">120 MCQs</div><div class="stat-tile-label">Interactive Quizzes &amp; Solutions</div></div>
    <div class="stat-tile"><div class="stat-tile-num">10 Labs</div><div class="stat-tile-label">Runnable Colab Security Labs</div></div>
    <div class="stat-tile"><div class="stat-tile-num">30 Videos</div><div class="stat-tile-label">Chapter Video Overviews</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${totalFigs}</div><div class="stat-tile-label">Zoomable Figures</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${Math.round(totalWords / 1000)}K</div><div class="stat-tile-label">Words (${totalSecs} Sections)</div></div>
  </section>

  <section class="home-section" id="course-pack">
    <div class="home-section-head">
      <h2 class="home-section-title">Course Study Pack &amp; Printable Reference PDFs</h2>
    </div>
    <div class="resource-pack-grid">
      <a class="resource-pack-card" href="./assets/${CHEAT_SHEET_PDF}" download>
        <span class="resource-pack-badge">2-Page PDF</span>
        <strong>Cybersecurity &amp; Agentic AI Cheat Sheet</strong>
        <span>Quick formulas (PBD, FAIR, Bayes, birthday bound), PQC sizes, OWASP ASI01–10 &amp; MITRE ATLAS controls.</span>
      </a>
      <a class="resource-pack-card" href="./assets/${SCHEDULE_PDF}" download>
        <span class="resource-pack-badge">1-Page Matrix</span>
        <strong>EMSE 6540 Course Schedule (Spring 2027)</strong>
        <span>14-week graduate syllabus mapping all 30 chapters, 10 Colab labs, 3 tabletops, and exam domains.</span>
      </a>
      <a class="resource-pack-card" href="./assets/${TABLETOP_PDF}" download>
        <span class="resource-pack-badge">Capstone Pack</span>
        <strong>3 Incident-Response Tabletop Exercises</strong>
        <span>Student briefs for MCP Connector Compromise, Poisoned RAG Assistant, and Autonomous AI-API C2 Triage.</span>
      </a>
      <a class="resource-pack-card" href="./assets/${LABS_ZIP}" download>
        <span class="resource-pack-badge">ZIP Bundle</span>
        <strong>All 10 Python / Colab Security Labs</strong>
        <span>Download all verified Jupyter notebooks in one archive for offline JupyterLab or Google Colab use.</span>
      </a>
    </div>
  </section>

  <section class="home-section" id="mastery-dashboard" aria-label="Course Mastery and Security+ Readiness Dashboard">
    <div class="home-section-head">
      <h2 class="home-section-title">Course Mastery &amp; Security+ / Agentic AI Readiness</h2>
      <button type="button" class="icon-btn" id="btn-reset-mastery" title="Clear saved quiz scores in this browser">Reset Quiz Progress</button>
    </div>
    <div class="mastery-dashboard">
      <div class="mastery-summary-grid">
        <div class="mastery-kpi">
          <div class="mastery-kpi-label">Quiz Mastery</div>
          <div class="mastery-kpi-value" id="mastery-correct-val">0 / 120</div>
          <div class="mastery-kpi-sub" id="mastery-pct-sub">0% verified correct</div>
        </div>
        <div class="mastery-kpi">
          <div class="mastery-kpi-label">Questions Attempted</div>
          <div class="mastery-kpi-value" id="mastery-answered-val">0 / 120</div>
          <div class="mastery-kpi-sub">Across 30 chapter self-checks</div>
        </div>
        <div class="mastery-kpi">
          <div class="mastery-kpi-label">Chapters Completed</div>
          <div class="mastery-kpi-value" id="mastery-chapters-val">0 / 30</div>
          <div class="mastery-kpi-sub"><a href="./chapters/appendix-a.html">View Multi-Framework Crosswalk →</a></div>
        </div>
      </div>
      <div class="mastery-part-grid">${masteryPartRows}</div>
    </div>
  </section>

  <section class="home-section" id="labs-directory">
    <div class="home-section-head">
      <h2 class="home-section-title">Hands-On Python &amp; Google Colab Security Labs (${labEntries.length})</h2>
      <a class="icon-btn" href="./assets/${LABS_ZIP}" download>↓ Download All 10 Labs (.zip)</a>
    </div>
    <p class="home-section-sub">Zero API keys required — every notebook runs directly in Google Colab or local Python 3 using standard cryptography and scientific packages.</p>
    <div class="labs-dir-grid">${labCardsHtml}</div>
  </section>

  <section class="home-section" id="parts">
    <div class="home-section-head"><h2 class="home-section-title">Book Structure Across 7 Parts</h2></div>
    <div class="lecture-grid">${partCards}</div>
  </section>

  <section class="home-section" id="toc">
    <div class="home-section-head"><h2 class="home-section-title">Complete Table of Contents</h2></div>
    <div class="table-scroll">
      <table class="reader-table">
        <thead><tr><th>Unit</th><th>Title</th><th>Part</th><th>Scope</th></tr></thead>
        <tbody>${tocRows}</tbody>
      </table>
    </div>
  </section>
</div>`;

  return buildShell({
    title: `${book.title} — Interactive Graduate Reader`,
    description: `${book.title} by ${book.author} — 30 chapters, 120 interactive MCQs, 10 runnable Python/Colab security labs, 30 video overviews, 83 figures, and reference PDFs.`,
    rootPrefix: './',
    bodyAttrs: 'data-chapter="home" data-chapter-title="Book Overview"',
    shellClass: 'is-home',
    crumbLabel: 'Book Overview',
    sidebarHtml: buildSidebar(book, 'home', './'),
    mainHtml,
    assetHashes,
    totalChapters: book.chapters.length,
  });
}

function buildChapterVideoCard(ch, video) {
  if (!video) return '';
  const watchUrl = `https://www.youtube.com/watch?v=${video.id}&list=${YOUTUBE_PLAYLIST_ID}&index=${video.index}`;
  const fullTitle = `Chapter ${ch.chapNum}: ${video.title}`;
  return `<section class="chapter-video-card no-print" id="chapter-video" aria-labelledby="chapter-video-title-${ch.slug}">
  <div class="chapter-video-header">
    <div class="chapter-video-header-main">
      <span class="chapter-video-badge">Chapter Video</span>
      <span class="chapter-video-title" id="chapter-video-title-${ch.slug}">${escapeHtml(video.title)}</span>
      <span class="chapter-video-duration">${escapeHtml(video.duration)}</span>
    </div>
    <div class="chapter-video-header-actions">
      <a class="chapter-video-ext" href="${escapeHtml(watchUrl)}" target="_blank" rel="noopener noreferrer" aria-label="YouTube — Open ${escapeHtml(fullTitle)} in a new tab" title="Open in YouTube">YouTube ↗</a>
      <button type="button" class="chapter-video-toggle" data-video-toggle aria-expanded="true" aria-controls="chapter-video-body-${ch.slug}">Hide</button>
    </div>
  </div>
  <div class="chapter-video-body" id="chapter-video-body-${ch.slug}">
    <div class="chapter-video-stage" data-video-embed data-video-id="${video.id}" data-video-list="${YOUTUBE_PLAYLIST_ID}" data-video-title="${escapeHtml(fullTitle)}">
      <button type="button" class="chapter-video-poster" data-video-play aria-label="Play ${escapeHtml(fullTitle)} (${escapeHtml(video.duration)})">
        <img class="chapter-video-cover" src="../assets/${VIDEO_COVER_FILENAME}" width="1344" height="756" alt="">
        <span class="chapter-video-scrim" aria-hidden="true"></span>
        <span class="chapter-video-play-btn" aria-hidden="true">
          <span class="chapter-video-play-circle">▶</span>
          <span class="chapter-video-play-meta">
            <span class="chapter-video-play-label">Play Chapter ${ch.chapNum} Video</span>
            <span class="chapter-video-play-sub">${escapeHtml(video.duration)} · Embedded Player</span>
          </span>
        </span>
      </button>
    </div>
  </div>
</section>`;
}

function buildChapterLabCard(ch, lab) {
  if (!lab) return '';
  const tagHtml = lab.tags.map((t) => `<span class="lab-tag">${escapeHtml(t)}</span>`).join('');
  return `<section class="chapter-lab-card no-print" id="chapter-lab" aria-labelledby="chapter-lab-title-${ch.slug}">
  <div class="chapter-lab-top">
    <div class="chapter-lab-meta">
      <span class="lab-num-badge">Hands-On Lab ${String(lab.num).padStart(2, '0')} · Python / Colab</span>
      <h2 class="chapter-lab-title" id="chapter-lab-title-${ch.slug}">${escapeHtml(lab.title)}</h2>
    </div>
    <div class="chapter-lab-actions">
      <a class="lab-colab-btn" href="${colabUrl(lab.file)}" target="_blank" rel="noopener noreferrer">▶ Open in Google Colab ↗</a>
      <a class="lab-secondary-btn" href="${githubNotebookUrl(lab.file)}" target="_blank" rel="noopener noreferrer">GitHub</a>
      <a class="lab-secondary-btn" href="../assets/notebooks/${encodeURIComponent(lab.file)}" download>↓ .ipynb</a>
    </div>
  </div>
  <p class="chapter-lab-desc">${escapeHtml(lab.summary)}</p>
  <div class="lab-tags">${tagHtml}</div>
</section>`;
}

function buildChapterPage(book, ch, index, assetHashes, answerKeyMap) {
  const prev = index > 0 ? book.chapters[index - 1] : null;
  const next = index < book.chapters.length - 1 ? book.chapters[index + 1] : null;
  const pt = book.parts.find((p) => p.id === ch.partId);
  const kicker = pt ? `Part ${pt.num} · ${pt.title} · ${ch.label}` : ch.label;
  const video = CHAPTER_VIDEOS[ch.slug] || null;
  const lab = CHAPTER_LABS[ch.slug] || null;
  const answerKey = !ch.isAppendix ? answerKeyMap.get(ch.chapNum) || null : null;

  const tocVideoItem = video
    ? `<li><a class="toc-link toc-link-video" href="#chapter-video">▶ Chapter Video (${escapeHtml(video.duration)})</a></li>\n`
    : '';
  const tocLabItem = lab
    ? `<li><a class="toc-link toc-link-lab" href="#chapter-lab">⌘ Colab Lab ${String(lab.num).padStart(2, '0')}</a></li>\n`
    : '';
  const tocQuizItem = answerKey
    ? `\n<li><a class="toc-link toc-link-quiz" href="#chapter-quiz">✓ Interactive Self-Check (4)</a></li>`
    : '';

  const tocLinks =
    tocVideoItem +
    tocLabItem +
    ch.sections
      .filter((s) => s.level === 2)
      .map((s) => `<li><a class="toc-link" href="#${escapeHtml(s.id)}">${escapeHtml(s.title)}</a></li>`)
      .join('\n') +
    tocQuizItem;

  const tocHtml = tocLinks
    ? `<aside class="toc-rail" aria-label="On this page">
        <div class="toc-rail-title">On This Page</div>
        <ul class="toc-list">${tocLinks}</ul>
      </aside>`
    : '';

  const bodyHtml = renderChapterBody(ch, answerKey, '../assets/figures/');
  const videoCardHtml = buildChapterVideoCard(ch, video);
  const labCardHtml = buildChapterLabCard(ch, lab);
  const printVideoHtml = video
    ? `<div class="print-only-video-link"><strong>▶ Chapter ${ch.chapNum} Video (${escapeHtml(video.duration)}):</strong> ${escapeHtml(video.title)} — <a href="${escapeHtml(`https://www.youtube.com/watch?v=${video.id}&list=${YOUTUBE_PLAYLIST_ID}&index=${video.index}`)}">https://youtu.be/${escapeHtml(video.id)}</a></div>`
    : '';

  const pagerHtml = `<nav class="chapter-pager" aria-label="Chapter navigation">
    ${prev ? `<a class="pager-card" href="./${prev.slug}.html"><span class="pager-dir">← Previous</span><span class="pager-title">${escapeHtml(prev.label)}: ${escapeHtml(prev.title)}</span></a>` : '<span></span>'}
    ${next ? `<a class="pager-card pager-next" href="./${next.slug}.html"><span class="pager-dir">Next →</span><span class="pager-title">${escapeHtml(next.label)}: ${escapeHtml(next.title)}</span></a>` : '<span></span>'}
  </nav>`;

  const mainHtml = `<article class="chapter-article">
    <header class="chapter-hero">
      <div class="chapter-kicker">${escapeHtml(kicker)}</div>
      <h1 class="chapter-title">${escapeHtml(ch.title)}</h1>
      <div class="chapter-meta-row">
        <span>${ch.readingMinutes} min read</span>
        <span>·</span>
        <span>${ch.wordCount.toLocaleString()} words</span>
        <span>·</span>
        <span>${ch.figureCount} ${ch.figureCount === 1 ? 'figure' : 'figures'}</span>
        ${answerKey ? '<span>·</span><span>4 interactive MCQs</span>' : ''}
        ${lab ? `<span>·</span><span>Lab ${String(lab.num).padStart(2, '0')} included</span>` : ''}
      </div>
      <div class="chapter-actions no-print">
        <button type="button" class="icon-btn" data-complete-toggle>Mark chapter complete</button>
        <button type="button" class="icon-btn" data-bookmark-toggle>☆ Bookmark chapter</button>
        <button type="button" class="icon-btn" data-print-pdf title="Save or print just this chapter as a clean PDF">⎙ Save Chapter PDF</button>
        <a class="icon-btn" href="../assets/${PDF_FILENAME}" download>↓ Full Book PDF</a>
      </div>
    </header>
    ${videoCardHtml}
    ${labCardHtml}
    ${printVideoHtml}
    <div class="reader-body">${bodyHtml}</div>
    ${pagerHtml}
  </article>`;

  return buildShell({
    title: `${ch.label}: ${ch.title} — ${book.title}`,
    description: `${ch.label}: ${ch.title} from ${book.title} by ${book.author}.`,
    rootPrefix: '../',
    bodyAttrs: `data-chapter="${ch.slug}" data-chapter-title="${escapeHtml(ch.label + ': ' + ch.title)}"`,
    crumbLabel: `${ch.label} · ${ch.title}`,
    sidebarHtml: buildSidebar(book, ch.slug, '../'),
    mainHtml,
    tocHtml,
    assetHashes,
    totalChapters: book.chapters.length,
  });
}

function buildPdfBuilderPage(book, assetHashes) {
  const chMap = new Map(book.chapters.map((c) => [c.slug, c]));

  const partCheckCards = book.parts
    .map((pt) => {
      const checks = pt.chapters
        .map((n) => {
          const slug = `ch${String(n).padStart(2, '0')}`;
          const c = chMap.get(slug);
          return c
            ? `<label class="pdf-check-row"><input type="checkbox" class="pdf-ch-cb" data-part="${pt.id}" value="${slug}" checked> <span><strong>Ch. ${n}.</strong> ${escapeHtml(c.title)}</span></label>`
            : '';
        })
        .join('');
      return `<div class="pdf-part-card">
        <div class="pdf-part-head">
          <span>Part ${pt.num}: ${escapeHtml(pt.title)}</span>
          <button type="button" class="icon-btn" data-toggle-part="${pt.id}" style="height:26px;font-size:0.75rem">Toggle</button>
        </div>
        ${checks}
      </div>`;
    })
    .join('\n');

  const backChecks = book.chapters
    .filter((c) => c.isAppendix)
    .map((c) => `<label class="pdf-check-row"><input type="checkbox" class="pdf-ch-cb" data-part="ref" value="${c.slug}" checked> <span><strong>${escapeHtml(c.label)}:</strong> ${escapeHtml(c.title)}</span></label>`)
    .join('');

  const mainHtml = `<div class="home-container">
  <section class="home-section">
    <div class="home-section-head">
      <h1 class="home-section-title" style="font-size:1.8rem">Create &amp; Download Custom PDF</h1>
    </div>
    <p style="color:var(--ink-secondary);max-width:72ch;margin-bottom:18px">Download the pre-built complete textbook PDF (with Cover Page, clickable YouTube links for all 30 chapter videos, and all 83 figures) in one click, or select any combination of Parts and Chapters below to generate a clean, print-ready custom PDF directly in your browser (choose <strong>Save as PDF</strong> in the print dialog).</p>

    <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:20px" class="no-print">
      <a class="btn-primary" href="./assets/${PDF_FILENAME}" download>↓ Download Pre-Built Full Book PDF</a>
      <button type="button" class="icon-btn" id="btn-generate-custom-pdf" style="background:var(--gw-teal);color:#FFF;border-color:var(--gw-teal);font-weight:700;height:40px;padding:0 18px">⎙ Generate Selected Chapters PDF</button>
      <button type="button" class="icon-btn" id="btn-select-all" style="height:40px">Select All</button>
      <button type="button" class="icon-btn" id="btn-select-ai" style="height:40px">Only AI &amp; Agentic (Ch. 3, 20–21, 23, 30)</button>
      <button type="button" class="icon-btn" id="btn-select-none" style="height:40px">Clear All</button>
    </div>

    <div style="display:flex;gap:18px;align-items:center;margin-bottom:10px;font-size:0.9rem" class="no-print">
      <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="opt-cover" checked> Include Cover Page</label>
      <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="opt-toc" checked> Include Table of Contents</label>
      <span id="pdf-selection-count" style="color:var(--ink-muted);font-family:var(--font-mono)"></span>
    </div>

    <div class="pdf-builder-grid no-print">
      ${partCheckCards}
      <div class="pdf-part-card">
        <div class="pdf-part-head">
          <span>Front Matter, Appendices &amp; References</span>
          <button type="button" class="icon-btn" data-toggle-part="ref" style="height:26px;font-size:0.75rem">Toggle</button>
        </div>
        ${backChecks}
      </div>
    </div>
  </section>
</div>
<script>
(function(){
  const cbs = [...document.querySelectorAll('.pdf-ch-cb')];
  const countEl = document.getElementById('pdf-selection-count');
  function updateCount() {
    const n = cbs.filter(c => c.checked).length;
    if (countEl) countEl.textContent = n + ' of ' + cbs.length + ' units selected';
  }
  cbs.forEach(c => c.addEventListener('change', updateCount));
  updateCount();

  document.getElementById('btn-select-all')?.addEventListener('click', () => { cbs.forEach(c => c.checked = true); updateCount(); });
  document.getElementById('btn-select-none')?.addEventListener('click', () => { cbs.forEach(c => c.checked = false); updateCount(); });
  document.getElementById('btn-select-ai')?.addEventListener('click', () => {
    const aiSet = new Set(['ch03','ch20','ch21','ch23','ch30']);
    cbs.forEach(c => c.checked = aiSet.has(c.value));
    updateCount();
  });
  document.querySelectorAll('[data-toggle-part]').forEach(btn => {
    btn.addEventListener('click', () => {
      const pid = btn.dataset.togglePart;
      const group = cbs.filter(c => c.dataset.part === pid);
      const anyUnchecked = group.some(c => !c.checked);
      group.forEach(c => c.checked = anyUnchecked);
      updateCount();
    });
  });

  document.getElementById('btn-generate-custom-pdf')?.addEventListener('click', () => {
    const selected = cbs.filter(c => c.checked).map(c => c.value);
    if (!selected.length) { alert('Please select at least one chapter to include in your PDF.'); return; }
    const includeCover = document.getElementById('opt-cover')?.checked ? '1' : '0';
    const includeToc = document.getElementById('opt-toc')?.checked ? '1' : '0';
    const url = './print-book.html?chapters=' + encodeURIComponent(selected.join(',')) + '&cover=' + includeCover + '&toc=' + includeToc + '&autoprint=1';
    window.open(url, '_blank');
  });
})();
</script>`;

  return buildShell({
    title: `Create Custom PDF — ${book.title}`,
    description: 'Select chapters and parts to create and download a custom print-ready PDF.',
    rootPrefix: './',
    bodyAttrs: 'data-chapter="pdf-builder" data-chapter-title="Create Custom PDF"',
    shellClass: 'is-home',
    crumbLabel: 'Create Custom PDF',
    sidebarHtml: buildSidebar(book, 'pdf-builder', './'),
    mainHtml,
    assetHashes,
    totalChapters: book.chapters.length,
  });
}

function buildPrintBookHtml(book) {
  const tocItems = book.chapters
    .map((c) => {
      const video = CHAPTER_VIDEOS[c.slug];
      const videoLink = video
        ? ` <a class="print-toc-video" href="${escapeHtml(`https://www.youtube.com/watch?v=${video.id}&list=${YOUTUBE_PLAYLIST_ID}&index=${video.index}`)}">▶ ${escapeHtml(video.duration)}</a>`
        : '';
      return `<li data-toc-slug="${c.slug}"><span>${escapeHtml(c.label)}</span> — ${escapeHtml(c.title)}${videoLink}</li>`;
    })
    .join('\n');

  const chaptersHtml = book.chapters
    .map((c) => {
      const pt = book.parts.find((p) => p.id === c.partId);
      const kicker = pt ? `Part ${pt.num} · ${pt.title} · ${c.label}` : c.label;
      const video = CHAPTER_VIDEOS[c.slug];
      const watchUrl = video
        ? `https://www.youtube.com/watch?v=${video.id}&list=${YOUTUBE_PLAYLIST_ID}&index=${video.index}`
        : '';
      const shortUrl = video ? `https://youtu.be/${video.id}` : '';
      const videoBanner = video
        ? `<div class="print-video-banner">
            <div class="print-video-top">
              <span class="print-video-badge">▶ Chapter Video</span>
              <span class="print-video-title">${escapeHtml(video.title)}</span>
              <span class="print-video-dur">${escapeHtml(video.duration)}</span>
            </div>
            <div class="print-video-link-row">Watch on YouTube: <a href="${escapeHtml(watchUrl)}">${escapeHtml(shortUrl)}</a></div>
          </div>`
        : '';
      return `<section class="print-chapter" data-print-slug="${c.slug}">
        <div class="print-kicker">${escapeHtml(kicker)}</div>
        <h1 class="print-ch-title">${escapeHtml(c.title)}</h1>
        ${videoBanner}
        ${renderBlocks(c.blocks, './assets/figures/', { isPrint: true })}
      </section>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(book.title)} — Print Edition</title>
  <style>
    @page { size: letter; margin: 0.72in 0.78in; }
    @page cover { margin: 0; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Georgia, 'Liberation Serif', serif;
      color: #0F172A;
      font-size: 10.2pt;
      line-height: 1.56;
      background: #FFFFFF;
    }
    a { color: #0B5D6B; text-decoration: underline; }
    .print-toolbar {
      position: sticky; top: 0; z-index: 99;
      background: #0B2545; color: #FFF; padding: 12px 24px;
      display: flex; align-items: center; justify-content: space-between;
      font-family: 'Liberation Sans', sans-serif; font-size: 14px;
    }
    .print-toolbar button {
      background: #14B8A6; color: #0B2545; border: none; border-radius: 6px;
      padding: 8px 18px; font-weight: 700; cursor: pointer; font-size: 14px;
    }
    .cover-page {
      page: cover;
      break-after: page;
      page-break-after: always;
      width: 100%;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #071324;
    }
    .cover-page img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .toc-page {
      break-after: page;
      page-break-after: always;
      padding: 12pt 0;
    }
    .toc-page h1 {
      font-family: 'Liberation Sans', sans-serif;
      color: #0B2545;
      border-bottom: 2px solid #0F766E;
      padding-bottom: 6pt;
      margin-bottom: 10pt;
    }
    .print-playlist-banner {
      background: #F1F5F9;
      border: 1px solid #CBD5E1;
      border-left: 3.5pt solid #0B2545;
      border-radius: 4pt;
      padding: 7pt 10pt;
      margin: 0 0 11pt 0;
      font-family: 'Liberation Sans', sans-serif;
      font-size: 8.6pt;
      color: #0F172A;
    }
    .print-playlist-banner strong { color: #0B2545; }
    .toc-page ul { list-style: none; padding: 0; margin: 0; columns: 2; column-gap: 22pt; font-size: 8.7pt; line-height: 1.56; }
    .toc-page li { break-inside: avoid; }
    .toc-page li span { font-weight: 700; color: #0B2545; }
    .print-toc-video {
      font-family: 'Liberation Sans', sans-serif;
      font-size: 7.4pt;
      font-weight: 600;
      color: #0B5D6B;
      margin-left: 4pt;
      text-decoration: none;
      white-space: nowrap;
    }
    .print-chapter {
      break-before: page;
      page-break-before: always;
    }
    .print-kicker {
      font-family: 'Liberation Sans', sans-serif;
      font-size: 8.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #0F766E;
      margin-bottom: 4pt;
    }
    .print-ch-title {
      font-family: 'Liberation Sans', sans-serif;
      font-size: 20pt;
      color: #0B2545;
      margin: 0 0 10pt 0;
      padding-bottom: 8pt;
      border-bottom: 1.5px solid #CBD5E1;
    }
    .print-video-banner {
      background: #F8FAFC;
      border: 1px solid #CBD5E1;
      border-left: 3.5pt solid #0B2545;
      border-radius: 4pt;
      padding: 7.5pt 11pt;
      margin: 0 0 12pt 0;
      font-family: 'Liberation Sans', sans-serif;
      break-inside: avoid;
    }
    .print-video-top { display: flex; align-items: center; gap: 7pt; flex-wrap: wrap; margin-bottom: 3pt; }
    .print-video-badge { background: #0B2545; color: #FFFFFF; font-size: 7pt; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; padding: 1.5pt 6pt; border-radius: 3pt; }
    .print-video-title { font-size: 9.2pt; font-weight: 700; color: #0B2545; }
    .print-video-dur { font-size: 8pt; color: #475569; font-weight: 600; }
    .print-video-link-row { font-size: 8.4pt; color: #334155; }
    .print-video-link-row a { color: #0B5D6B; font-weight: 600; }
    h2 {
      font-family: 'Liberation Sans', sans-serif;
      font-size: 13pt;
      color: #0B2545;
      margin: 16pt 0 6pt 0;
      break-after: avoid;
    }
    h3 {
      font-family: 'Liberation Sans', sans-serif;
      font-size: 11pt;
      color: #0F766E;
      margin: 12pt 0 4pt 0;
      break-after: avoid;
    }
    p { margin: 0 0 8pt 0; text-align: justify; }
    .reader-figure {
      margin: 12pt 0 14pt 0;
      text-align: center;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .reader-figure img {
      max-width: 100%;
      max-height: 4.1in;
      height: auto;
      border: 1px solid #E2E8F0;
      border-radius: 4pt;
    }
    .reader-figure figcaption {
      font-family: 'Liberation Sans', sans-serif;
      font-size: 8.5pt;
      color: #475569;
      margin-top: 5pt;
      text-align: left;
    }
    .reader-table {
      width: 100%;
      border-collapse: collapse;
      margin: 10pt 0 14pt 0;
      font-family: 'Liberation Sans', sans-serif;
      font-size: 8.5pt;
      break-inside: avoid;
    }
    .reader-table th {
      background: #0B2545;
      color: #FFFFFF;
      text-align: left;
      padding: 5pt 7pt;
    }
    .reader-table td {
      border-bottom: 1px solid #CBD5E1;
      padding: 5pt 7pt;
      vertical-align: top;
    }
    .chapter-code-block {
      background: #F8FAFC;
      border: 1px solid #CBD5E1;
      border-left: 3pt solid #0F766E;
      padding: 8pt 10pt;
      font-family: 'Liberation Mono', monospace;
      font-size: 8.5pt;
      white-space: pre-wrap;
      break-inside: avoid;
    }
    @media print {
      .print-toolbar { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="print-toolbar">
    <span><strong>Print / Save as PDF View</strong> — ${escapeHtml(book.title)}</span>
    <button type="button" onclick="window.print()">⎙ Save as PDF / Print</button>
  </div>
  <section class="cover-page" id="print-cover">
    <img src="./assets/${COVER_FILENAME}" alt="Book Cover">
  </section>
  <section class="toc-page" id="print-toc">
    <h1>Contents</h1>
    <div class="print-playlist-banner"><strong>▶ Video Companion (30 Chapter Overviews):</strong> <a href="${escapeHtml(YOUTUBE_PLAYLIST_URL)}">${escapeHtml(YOUTUBE_PLAYLIST_URL)}</a></div>
    <ul>${tocItems}</ul>
  </section>
  ${chaptersHtml}
  <script>
    (function(){
      const params = new URLSearchParams(window.location.search);
      const chParam = params.get('chapters');
      if (chParam) {
        const keep = new Set(chParam.split(',').map(s => s.trim()).filter(Boolean));
        document.querySelectorAll('[data-print-slug]').forEach(el => {
          if (!keep.has(el.dataset.printSlug)) el.remove();
        });
        document.querySelectorAll('[data-toc-slug]').forEach(el => {
          if (!keep.has(el.dataset.tocSlug)) el.remove();
        });
      }
      if (params.get('cover') === '0') document.getElementById('print-cover')?.remove();
      if (params.get('toc') === '0') document.getElementById('print-toc')?.remove();
      if (params.get('autoprint') === '1') {
        window.addEventListener('load', () => setTimeout(() => window.print(), 450));
      }
    })();
  </script>
</body>
</html>`;
}

// ============================================================================
// MAIN BUILD
// ============================================================================
const book = JSON.parse(fs.readFileSync(path.join(SRC, 'data', 'book.json'), 'utf8'));
const answerKeyMap = parseAnswerKeys(book);

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'chapters'), { recursive: true });
fs.mkdirSync(path.join(DIST, 'assets'), { recursive: true });

// Copy static assets (cover, figures, pre-built PDFs if present)
copyDirSync(path.join(SRC, 'assets'), path.join(DIST, 'assets'));
fs.copyFileSync(path.join(SRC, 'styles', 'reader.css'), path.join(DIST, 'assets', 'reader.css'));
fs.copyFileSync(path.join(SRC, 'client', 'reader.js'), path.join(DIST, 'assets', 'reader.js'));

// Copy Colab notebooks and bundle downloadable ZIP archive
let notebookCount = 0;
if (fs.existsSync(NOTEBOOKS_DIR)) {
  const ipynbs = fs.readdirSync(NOTEBOOKS_DIR).filter((f) => f.endsWith('.ipynb')).sort();
  if (ipynbs.length > 0) {
    const distNbDir = path.join(DIST, 'assets', 'notebooks');
    fs.mkdirSync(distNbDir, { recursive: true });
    for (const f of ipynbs) {
      fs.copyFileSync(path.join(NOTEBOOKS_DIR, f), path.join(distNbDir, f));
    }
    const zipPath = path.join(DIST, 'assets', LABS_ZIP);
    const pyZip = `
import os, sys, zipfile
src_dir, zip_path = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
    for name in sorted(os.listdir(src_dir)):
        if name.endswith('.ipynb') or name == 'README.md':
            zf.write(os.path.join(src_dir, name), arcname=os.path.join('Cybersecurity_Agentic_AI_Labs', name))
`;
    execFileSync('python3', ['-c', pyZip, NOTEBOOKS_DIR, zipPath]);
    notebookCount = ipynbs.length;
  }
}

// Build search index (includes prose, code, captions, and table cells)
const searchIndex = [];
for (const ch of book.chapters) {
  let curSec = { id: '', title: ch.title };
  let buf = [];
  const flush = () => {
    const joined = buf.join(' ').replace(/\s+/g, ' ').trim();
    if (!joined) return;
    searchIndex.push({
      slug: ch.slug,
      chapterLabel: ch.label,
      anchor: curSec.id,
      title: curSec.title,
      snippet: joined.slice(0, 180) + (joined.length > 180 ? '…' : ''),
      haystack: (ch.label + ' ' + ch.title + ' ' + curSec.title + ' ' + joined).toLowerCase(),
    });
    buf = [];
  };
  for (const b of ch.blocks) {
    if (b.type === 'h2') {
      flush();
      curSec = { id: b.id, title: b.text };
    } else if (b.type === 'p' || b.type === 'code') {
      buf.push(b.text || '');
    } else if (b.type === 'figure' && b.caption) {
      buf.push(b.caption);
    } else if (b.type === 'table' && b.rows?.length) {
      for (const row of b.rows) {
        buf.push(row.map((cell) => String(cell).replace(/<[^>]+>/g, ' ')).join(' '));
      }
    }
  }
  flush();
}
const searchIdxPath = path.join(DIST, 'assets', 'search-index.js');
fs.writeFileSync(searchIdxPath, `window.BOOK_SEARCH_INDEX = ${JSON.stringify(searchIndex)};`);

const assetHashes = {
  css: fileHash(path.join(DIST, 'assets', 'reader.css')),
  js: fileHash(path.join(DIST, 'assets', 'reader.js')),
  idx: fileHash(searchIdxPath),
};

// Render pages
fs.writeFileSync(path.join(DIST, 'index.html'), buildHomePage(book, assetHashes));
fs.writeFileSync(path.join(DIST, 'pdf-builder.html'), buildPdfBuilderPage(book, assetHashes));
fs.writeFileSync(path.join(DIST, 'print-book.html'), buildPrintBookHtml(book));
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

book.chapters.forEach((ch, idx) => {
  fs.writeFileSync(path.join(DIST, 'chapters', `${ch.slug}.html`), buildChapterPage(book, ch, idx, assetHashes, answerKeyMap));
});

console.log(
  `Built ${book.chapters.length} chapters (${answerKeyMap.size} interactive quizzes = ${answerKeyMap.size * 4} MCQs, ${notebookCount} Colab labs bundled) + index.html + pdf-builder.html + print-book.html (${searchIndex.length} searchable sections).`
);
