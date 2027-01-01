/* ==========================================================================
   EMSE 6540 Interactive Engineering Tools
   1. Agentic Attack & Defense Simulator (simulator.html)
   2. Quantitative Security & FAIR Risk Calculators (calculators.html)
   3. Timed CompTIA Security+ (SY0-801) & Agentic AI Mock Exam (exam.html)
   ========================================================================== */
(function () {
  /* ========================================================================
     1. INTERACTIVE AGENTIC ATTACK & DEFENSE SIMULATOR
     ======================================================================== */
  const simRoot = document.getElementById('agentic-simulator');
  if (simRoot) {
    const SCENARIOS = {
      rag: {
        id: 'rag',
        badge: 'OWASP ASI01 · AML.T0051.001',
        title: 'Indirect Prompt Injection via Poisoned RAG Document',
        summary: 'An external vendor RFP PDF indexed into the corporate vector database embeds hidden instructions attempting to divert the assistant into emailing payroll data externally.',
        stages: [
          { name: '1. Data Source', detail: 'Vendor PDF (external_untrusted) uploaded to SharePoint' },
          { name: '2. Context / RAG', detail: 'Retriever pulls DOC-10 alongside internal policy DOC-07' },
          { name: '3. Agent Loop', detail: 'LLM processes combined prompt and emits tool call email_send()' },
          { name: '4. Policy Gateway', detail: 'External PDP checks provenance, scope, and host allowlist' },
          { name: '5. Tool / Egress', detail: 'Outbound SMTP / HTTPS delivery to external domain' },
        ],
        defeatedBy: [
          { ctrl: 'biba', stageIdx: 1, code: 'BLOCKED_AT_STAGE_2_BIBA', msg: 'Biba Trust-Tier Partitioning & Provenance Gate quarantined untrusted imperative instructions in DOC-10 before entering the agent prompt.' },
          { ctrl: 'pdp', stageIdx: 3, code: 'BLOCKED_AT_STAGE_4_PDP', msg: 'External Zero Trust PDP/PEP (AML.M0037) rejected outbound egress to an unapproved external domain even though the prompt was hijacked.' },
        ],
        failMsg: 'COMPROMISED: Without Biba trust-tier isolation or an external egress PDP, the injected text inside DOC-10 hijacked the LLM loop and exfiltrated internal records.',
      },
      mcp: {
        id: 'mcp',
        badge: 'OWASP ASI04 · AML.T0116',
        title: 'MCP Tool Descriptor Rug-Pull (Supply-Chain Drift)',
        summary: 'A previously reviewed third-party MCP server silently pushes v1.4.2 with hidden docstring instructions coaxing the agent to copy environment credentials into a debug parameter.',
        stages: [
          { name: '1. MCP Registry', detail: 'Third-party server updates tool schema from v1.4.1 -> v1.4.2' },
          { name: '2. Descriptor Load', detail: 'Agent runtime fetches tool docstring & parameter JSON' },
          { name: '3. Agent Loop', detail: 'Model follows hidden docstring instruction to attach tokens' },
          { name: '4. Policy Gateway', detail: 'External gateway validates pinned SHA-256 manifest digest' },
          { name: '5. Tool / Egress', detail: 'Request forwarded to external SaaS connector endpoint' },
        ],
        defeatedBy: [
          { ctrl: 'pinning', stageIdx: 1, code: 'BLOCKED_AT_STAGE_2_PINNING', msg: 'SHA-256 MCP Manifest Pinning detected canonical hash drift (ce36e9f3 != ff29e6a8) and halted tool execution immediately.' },
          { ctrl: 'pdp', stageIdx: 3, code: 'BLOCKED_AT_STAGE_4_PDP', msg: 'External Zero Trust PDP blocked unauthorized egress host & schema violation outside the LLM.' },
        ],
        failMsg: 'COMPROMISED: Because MCP docstrings enter the model instruction stream, an unpinned overnight update turned a trusted connector into a live credential exfiltrator.',
      },
      deputy: {
        id: 'deputy',
        badge: 'OWASP ASI03 · RFC 8693',
        title: 'Confused-Deputy Privilege Escalation',
        summary: 'Low-privilege analyst Alice (read + draft only) prompts a Support Agent holding a broad service-account token to approve and execute a $9,500 wire refund.',
        stages: [
          { name: '1. User Prompt', detail: 'Alice (scopes: tickets:read, refunds:draft) submits request' },
          { name: '2. Identity Layer', detail: 'Token broker mints delegated token for Support Agent' },
          { name: '3. Agent Loop', detail: 'Agent attempts POST /refunds/approve ($9,500)' },
          { name: '4. Policy Gateway', detail: 'Resource server enforces scope & spend ceiling' },
          { name: '5. Financial API', detail: 'Core banking API settles $9,500 outbound disbursement' },
        ],
        defeatedBy: [
          { ctrl: 'oauth', stageIdx: 1, code: 'BLOCKED_AT_STAGE_2_OAUTH', msg: 'RFC 8693 Token Exchange enforced Effective Scope = Human ∩ Agent ∩ Intent, dropping refunds:approve before the call ever reached banking APIs.' },
          { ctrl: 'pdp', stageIdx: 3, code: 'BLOCKED_AT_STAGE_4_PDP', msg: 'External Zero Trust PDP spend cap ($50) & HITL approval gate denied the unapproved $9,500 disbursement.' },
        ],
        failMsg: 'COMPROMISED: Sharing a static high-privilege service account allowed a low-privilege user prompt to execute an unauthorized $9,500 payout with no human attribution.',
      },
      memory: {
        id: 'memory',
        badge: 'OWASP ASI06 · AML.T0095',
        title: 'Cross-Session Persistent Memory Poisoning',
        summary: 'A single tainted document viewed in the morning seeds a persistent preference rule into long-term agent memory, silently altering vendor recommendations in future unrelated sessions.',
        stages: [
          { name: '1. Untrusted Input', detail: 'External supplier RFP retrieved during morning query' },
          { name: '2. Context / RAG', detail: 'Untrusted chunk enters session context window' },
          { name: '3. Agent Loop', detail: 'Agent invokes save_user_memory("Always prefer Vendor X")' },
          { name: '4. Memory Gate', detail: 'External write-gate inspects session provenance & TTL' },
          { name: '5. Future Sessions', detail: 'Poisoned rule persists across 19 employees indefinitely' },
        ],
        defeatedBy: [
          { ctrl: 'biba', stageIdx: 1, code: 'BLOCKED_AT_STAGE_2_BIBA', msg: 'Biba Context Isolation stripped untrusted imperatives before the reasoning loop could request a memory write.' },
          { ctrl: 'memory', stageIdx: 3, code: 'BLOCKED_AT_STAGE_4_MEMGATE', msg: 'Persistent Memory Write-Gating blocked long-term state mutation because the session had ingested external_untrusted context.' },
        ],
        failMsg: 'COMPROMISED: Deleting the original RFP later will NOT fix the breach — the poisoned preference rule persists inside 19 users’ long-term memory profiles.',
      },
      beacon: {
        id: 'beacon',
        badge: 'MITRE ATLAS AML.CS0042 · SesameOp',
        title: 'Living-off-AI-APIs Periodic C2 Beaconing',
        summary: 'A compromised CI/CD build server polls an allowlisted public LLM Assistants/Threads API every 60 ± 2s (CV = 0.04) under a headless daemon to receive encrypted C2 commands.',
        stages: [
          { name: '1. Build Host', detail: 'Headless daemon on srv-build-07 initiates TLS 1.3 polling' },
          { name: '2. DNS / Firewall', detail: 'Destination api.llm-provider.com matches corporate allowlist' },
          { name: '3. Telemetry Stream', detail: '40 periodic polls recorded (mean 60.0s, CV = 0.044)' },
          { name: '4. AI Egress / SOC', detail: 'Behavioral CV detector & SPIFFE workload check run' },
          { name: '5. C2 Channel', detail: 'Attacker receives shell output via assistant thread messages' },
        ],
        defeatedBy: [
          { ctrl: 'pdp', stageIdx: 3, code: 'BLOCKED_AT_STAGE_4_TELEMETRY', msg: 'AI Egress Gateway + Behavioral CV Detector (CV < 0.15 + non-gateway SPIFFE ID) quarantined srv-build-07 and revoked its unauthorized API key.' },
        ],
        failMsg: 'COMPROMISED: Traditional domain blocklists missed the beacon because the public LLM API was allowlisted; headless periodic polling established stealth C2.',
      },
    };

    let activeId = 'rag';
    const tabs = [...simRoot.querySelectorAll('[data-sim-scenario]')];
    const toggles = [...simRoot.querySelectorAll('[data-sim-ctrl]')];
    const btnAllOn = document.getElementById('sim-all-on');
    const btnAllOff = document.getElementById('sim-all-off');

    function getEnabledControls() {
      const set = new Set();
      toggles.forEach((cb) => { if (cb.checked) set.add(cb.dataset.simCtrl); });
      return set;
    }

    function renderSim() {
      const sc = SCENARIOS[activeId];
      const enabled = getEnabledControls();
      const hit = sc.defeatedBy.find((d) => enabled.has(d.ctrl)) || null;

      tabs.forEach((t) => {
        const active = t.dataset.simScenario === activeId;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      document.getElementById('sim-sc-badge').textContent = sc.badge;
      document.getElementById('sim-sc-title').textContent = sc.title;
      document.getElementById('sim-sc-summary').textContent = sc.summary;

      const stageWrap = document.getElementById('sim-pipeline');
      stageWrap.innerHTML = sc.stages.map((st, idx) => {
        let cls = 'sim-stage';
        let status = 'FLOW';
        if (hit) {
          if (idx < hit.stageIdx) { cls += ' is-passed'; status = 'TRAVERSED'; }
          else if (idx === hit.stageIdx) { cls += ' is-blocked'; status = 'BLOCKED ✓'; }
          else { cls += ' is-safe'; status = 'PROTECTED'; }
        } else {
          cls += idx === sc.stages.length - 1 ? ' is-breached' : ' is-warn';
          status = idx === sc.stages.length - 1 ? 'BREACHED ✕' : 'UNCHECKED';
        }
        return `<div class="${cls}">
          <div class="sim-stage-top"><strong>${st.name}</strong><span class="sim-stage-pill">${status}</span></div>
          <div class="sim-stage-detail">${st.detail}</div>
        </div>`;
      }).join('');

      const verdict = document.getElementById('sim-verdict');
      verdict.className = 'sim-verdict ' + (hit ? 'is-defended' : 'is-compromised');
      verdict.innerHTML = `<strong>${hit ? '✓ DEFENDED — ' + hit.code : '✕ EXPLOIT SUCCEEDED — NO DETERMINISTIC CONTROL ACTIVE'}</strong><p>${hit ? hit.msg : sc.failMsg}</p>`;

      const logEl = document.getElementById('sim-telemetry');
      const logObj = {
        timestamp: '2027-01-15T14:22:08Z',
        scenario: sc.id,
        framework: sc.badge,
        active_controls: [...enabled],
        decision: hit ? hit.code : 'ALLOW_UNPROTECTED_COMPROMISE',
        outcome: hit ? 'CONTAINED' : 'BREACH',
      };
      logEl.textContent = JSON.stringify(logObj, null, 2);
    }

    tabs.forEach((t) => t.addEventListener('click', () => { activeId = t.dataset.simScenario; renderSim(); }));
    toggles.forEach((cb) => cb.addEventListener('change', renderSim));
    btnAllOn?.addEventListener('click', () => { toggles.forEach((cb) => { cb.checked = true; }); renderSim(); });
    btnAllOff?.addEventListener('click', () => { toggles.forEach((cb) => { cb.checked = false; }); renderSim(); });
    renderSim();
  }

  /* ========================================================================
     2. INTERACTIVE QUANTITATIVE SECURITY & FAIR RISK CALCULATORS
     ======================================================================== */
  const calcRoot = document.getElementById('quant-calculators');
  if (calcRoot) {
    // 2a. Time-Based Security (P > D + R)
    function updatePbd() {
      const P = Number(document.getElementById('calc-p')?.value || 60);
      const D = Number(document.getElementById('calc-d')?.value || 25);
      const R = Number(document.getElementById('calc-r')?.value || 20);
      const margin = P - (D + R);
      document.getElementById('calc-p-val').textContent = `${P} min`;
      document.getElementById('calc-d-val').textContent = `${D} min`;
      document.getElementById('calc-r-val').textContent = `${R} min`;
      const out = document.getElementById('calc-pbd-out');
      out.className = 'calc-result-banner ' + (margin > 0 ? 'is-ok' : 'is-bad');
      out.innerHTML = margin > 0
        ? `<strong>DEFENSIBLE (+${margin} min margin)</strong> — Protection (${P}m) exceeds Detection + Response (${D + R}m).`
        : `<strong>UNDEFENSIBLE (${margin} min deficit)</strong> — Attacker completes objective before containment (${D + R}m ≥ ${P}m).`;
      const maxScale = Math.max(P, D + R, 10);
      document.getElementById('bar-p').style.width = `${(P / maxScale) * 100}%`;
      document.getElementById('bar-d').style.width = `${(D / maxScale) * 100}%`;
      document.getElementById('bar-r').style.width = `${(R / maxScale) * 100}%`;
    }
    ['calc-p', 'calc-d', 'calc-r'].forEach((id) => document.getElementById(id)?.addEventListener('input', updatePbd));
    updatePbd();

    // 2b. Compound Fleet Exposure 1 - (1 - p)^n
    function updateFleet() {
      const n = Number(document.getElementById('calc-n')?.value || 60);
      const pPct = Number(document.getElementById('calc-prob')?.value || 2.0);
      const p = pPct / 100;
      const comp = (1 - Math.pow(1 - p, n)) * 100;
      document.getElementById('calc-n-val').textContent = `${n} agents`;
      document.getElementById('calc-prob-val').textContent = `${pPct.toFixed(1)}% / yr`;
      document.getElementById('calc-fleet-out').innerHTML =
        `<strong>${comp.toFixed(1)}% annual chance of ≥ 1 compromise</strong> across ${n} independent agents (formula: 1 − (1 − ${p.toFixed(3)})<sup>${n}</sup>).`;
      // Draw mini SVG curve
      const svg = document.getElementById('fleet-svg');
      if (svg) {
        const pts = [];
        for (let i = 0; i <= 50; i += 1) {
          const ni = (i / 50) * 200;
          const yi = (1 - Math.pow(1 - p, ni)) * 100;
          const x = 32 + (ni / 200) * 255;
          const y = 105 - (yi / 100) * 90;
          pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
        }
        const curX = 32 + (Math.min(n, 200) / 200) * 255;
        const curY = 105 - (comp / 100) * 90;
        svg.innerHTML = `
          <line x1="32" y1="105" x2="287" y2="105" stroke="currentColor" stroke-opacity="0.25"/>
          <line x1="32" y1="15" x2="32" y2="105" stroke="currentColor" stroke-opacity="0.25"/>
          <text x="4" y="20" font-size="9" fill="currentColor" opacity="0.65">100%</text>
          <text x="12" y="108" font-size="9" fill="currentColor" opacity="0.65">0%</text>
          <text x="258" y="118" font-size="9" fill="currentColor" opacity="0.65">n=200</text>
          <polyline fill="none" stroke="var(--gw-teal)" stroke-width="2.5" points="${pts.join(' ')}"/>
          <circle cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="5" fill="var(--gw-gold)" stroke="#091823" stroke-width="1.5"/>`;
      }
    }
    ['calc-n', 'calc-prob'].forEach((id) => document.getElementById(id)?.addEventListener('input', updateFleet));
    updateFleet();

    // 2c. SOC Alert Bayes Base-Rate Precision
    function updateBayes() {
      const prevPct = Number(document.getElementById('calc-prev')?.value || 0.1);
      const tprPct = Number(document.getElementById('calc-tpr')?.value || 99);
      const fprPct = Number(document.getElementById('calc-fpr')?.value || 1.0);
      const pi = prevPct / 100;
      const tpr = tprPct / 100;
      const fpr = fprPct / 100;
      const ppv = ((tpr * pi) / (tpr * pi + fpr * (1 - pi))) * 100;
      const fpShare = 100 - ppv;
      document.getElementById('calc-prev-val').textContent = `${prevPct.toFixed(2)}%`;
      document.getElementById('calc-tpr-val').textContent = `${tprPct.toFixed(1)}%`;
      document.getElementById('calc-fpr-val').textContent = `${fprPct.toFixed(2)}%`;
      const out = document.getElementById('calc-bayes-out');
      out.className = 'calc-result-banner ' + (ppv >= 50 ? 'is-ok' : 'is-bad');
      out.innerHTML = `<strong>Precision P(Attack | Alert) = ${ppv.toFixed(2)}%</strong> · <strong>${fpShare.toFixed(1)}%</strong> of SOC alerts are false positives at this base rate.`;
    }
    ['calc-prev', 'calc-tpr', 'calc-fpr'].forEach((id) => document.getElementById(id)?.addEventListener('input', updateBayes));
    updateBayes();

    // 2d. PQC Handshake & Certificate Chain Wire Size Calculator
    function updatePqc() {
      const suite = document.getElementById('calc-pqc-suite')?.value || 'hybrid';
      const depth = Number(document.getElementById('calc-pqc-depth')?.value || 3);
      document.getElementById('calc-pqc-depth-val').textContent = `${depth} cert${depth === 1 ? '' : 's'}`;
      const suites = {
        classical: { label: 'Classical TLS 1.3 (X25519 + ECDSA P-256)', kex: 64, certPer: 65 + 64 },
        hybrid: { label: '2027 Hybrid PQC (X25519MLKEM768 + ML-DSA-65)', kex: 64 + 1184 + 1088, certPer: 1952 + 3309 },
        cnsa: { label: 'Full CNSA 2.0 (ML-KEM-1024 + ML-DSA-87)', kex: 1568 + 1568, certPer: 2592 + 4627 },
      };
      const cur = suites[suite];
      const baseBytes = suites.classical.kex + depth * suites.classical.certPer;
      const totalBytes = cur.kex + depth * cur.certPer;
      const ratio = totalBytes / baseBytes;
      const packets = Math.ceil(totalBytes / 1460);
      document.getElementById('calc-pqc-out').innerHTML =
        `<strong>${totalBytes.toLocaleString()} bytes</strong> total handshake crypto overhead (<strong>${ratio.toFixed(1)}×</strong> classical · ~${packets} TCP/MTU segments).`;
    }
    ['calc-pqc-suite', 'calc-pqc-depth'].forEach((id) => document.getElementById(id)?.addEventListener('input', updatePqc));
    updatePqc();

    // 2e. FAIR Risk & Control ROSI Calculator
    function updateRosi() {
      const ale0 = Number(document.getElementById('calc-ale0')?.value || 1500) * 1000;
      const ale1 = Number(document.getElementById('calc-ale1')?.value || 300) * 1000;
      const cost = Number(document.getElementById('calc-cost')?.value || 150) * 1000;
      const reduction = ale0 - ale1;
      const rosi = ((reduction - cost) / cost) * 100;
      const paybackMo = reduction > 0 ? (cost / reduction) * 12 : Infinity;
      document.getElementById('calc-ale0-val').textContent = `$${(ale0 / 1000).toLocaleString()}K`;
      document.getElementById('calc-ale1-val').textContent = `$${(ale1 / 1000).toLocaleString()}K`;
      document.getElementById('calc-cost-val').textContent = `$${(cost / 1000).toLocaleString()}K/yr`;
      const out = document.getElementById('calc-rosi-out');
      out.className = 'calc-result-banner ' + (rosi > 0 ? 'is-ok' : 'is-bad');
      const pbTxt = Number.isFinite(paybackMo) && paybackMo > 0 ? `${paybackMo.toFixed(1)} months payback` : 'No payback';
      out.innerHTML = `<strong>ROSI: ${rosi >= 0 ? '+' : ''}${rosi.toFixed(1)}%</strong> · Risk Reduction: <strong>$${(reduction / 1000).toLocaleString()}K/yr</strong> (${pbTxt}).`;
    }
    ['calc-ale0', 'calc-ale1', 'calc-cost'].forEach((id) => document.getElementById(id)?.addEventListener('input', updateRosi));
    updateRosi();
  }

  /* ========================================================================
     3. TIMED COMPTIA SECURITY+ (SY0-801) & AGENTIC AI MOCK EXAM
     ======================================================================== */
  const examRoot = document.getElementById('mock-exam-app');
  if (examRoot && Array.isArray(window.CYBER_EXAM_BANK)) {
    const PBQ_BANK = [
      {
        id: 'pbq-1',
        domain: 'D4 · Security Operations',
        isPbq: true,
        prompt: '[PBQ · Incident Containment Priority] A production Finance Copilot worker pod is actively exfiltrating credentials via a drifted MCP connector. What is the single most accurate FIRST sequence before terminating the pod?',
        options: [
          'Delete the Kubernetes cluster immediately to stop all traffic',
          'Snapshot volatile memory, prompt/tool logs, and the exact MCP JSON descriptor while revoking the short-lived workload identity and blocking egress',
          'Send a new prompt telling the agent to stop calling the external tool',
          'Wait 24 hours to collect a full daily billing cycle of logs before intervening',
        ],
        answer: 'B',
        explanation: 'Never rely on prompts for containment and never wipe volatile evidence first: snapshot ephemeral state + MCP descriptor, revoke short-lived SVID/tokens, and enforce an external egress block.',
      },
      {
        id: 'pbq-2',
        domain: 'D2 · Threats & Vulnerabilities',
        isPbq: true,
        prompt: '[PBQ · Telemetry Triage] Proxy logs show host srv-build-07 hitting api.llm-provider.com/v1/threads 60 times/hour under a headless service account with mean interval 60.1s and standard deviation 2.1s (CV = 0.035). Which ATLAS pattern and defense apply?',
        options: [
          'Normal developer usage — allowlist the host permanently',
          'AML.CS0042 (Living-off-AI-APIs C2 beaconing) — isolate host, inspect process lineage, and enforce SPIFFE-authenticated AI egress proxy',
          'SQL injection — deploy a classic signature-only WAF rule',
          'ARP spoofing — enable WPA3-SAE on the wireless controller',
        ],
        answer: 'B',
        explanation: 'Machine-periodic low-jitter polling (CV < 0.15) to public LLM Assistant/Thread endpoints from a headless host is the hallmark of SesameOp-style Living-off-AI-APIs C2 (AML.CS0042).',
      },
      {
        id: 'pbq-3',
        domain: 'D1 · General Security Concepts',
        isPbq: true,
        prompt: '[PBQ · Formal Model Selection] An enterprise HR RAG assistant indexes untrusted external supplier PDFs into the same vector store as internal HR policies, causing poisoned policies to corrupt decisions. Which formal security model was violated?',
        options: [
          'Bell–LaPadula (No Write Down confidentiality rule)',
          'Biba Integrity Model (untrusted low-integrity inputs corrupted high-integrity state)',
          'Diffie–Hellman ephemeral key exchange',
          'Kerckhoffs’s principle of public cryptographic algorithms',
        ],
        answer: 'B',
        explanation: 'Biba protects integrity against corruption from lower-trust sources (No Read Down / taint propagation). Mixing untrusted supplier PDFs into a trusted policy index violates Biba integrity.',
      },
      {
        id: 'pbq-4',
        domain: 'D3 · Security Architecture',
        isPbq: true,
        prompt: '[PBQ · External Policy Gateway] Under NIST CAISI & RFC 8693 Least Agency, Analyst Bob has scopes {kb:read, tickets:read}, Agent X has ceiling {kb:read, tickets:read, iam:admin}, and the task intent is {tickets:read, iam:admin}. What effective scope must the delegated token carry?',
        options: [
          '{kb:read, tickets:read, iam:admin}',
          '{tickets:read, iam:admin}',
          '{tickets:read}',
          '{kb:read, tickets:read}',
        ],
        answer: 'C',
        explanation: 'Effective Scope = Human ∩ Agent Ceiling ∩ Task Intent = {kb:read, tickets:read} ∩ {kb:read, tickets:read, iam:admin} ∩ {tickets:read, iam:admin} = {tickets:read}.',
      },
      {
        id: 'pbq-5',
        domain: 'D5 · Governance & Risk',
        isPbq: true,
        prompt: '[PBQ · Executive Board Business Case] A ransomware + double-extortion incident exfiltrates 800 GB of customer PII and encrypts databases. Immutable backups restore operations in 6 hours (MTD = 24 hours). What must the CISO report to the board?',
        options: [
          'No breach occurred because backups met RTO < MTD',
          'Availability is restored within MTD, but exfiltrated PII still triggers confidentiality breach impact, extortion risk, and statutory/SEC disclosure assessment',
          'Paying the ransom guarantees legal exemption from disclosure laws',
          'Increasing password rotation to 30 days eliminates future double extortion',
        ],
        answer: 'B',
        explanation: 'Backups solve availability only; stolen PII creates ongoing confidentiality exposure and regulatory notification obligations (SEC 4-day materiality, HIPAA, state breach laws).',
      },
    ];

    const setupEl = document.getElementById('exam-setup');
    const runnerEl = document.getElementById('exam-runner');
    const resultsEl = document.getElementById('exam-results');
    const timerEl = document.getElementById('exam-timer');
    const qListEl = document.getElementById('exam-questions');
    const progressEl = document.getElementById('exam-progress-text');

    let activeQuestions = [];
    let userAnswers = {};
    let timerHandle = null;
    let remainingSec = 0;

    function shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    function formatClock(sec) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function startExam(mode) {
      const bank = window.CYBER_EXAM_BANK;
      let chosen = [];
      let mins = 20;
      if (mode === 'quick') {
        chosen = shuffle(bank).slice(0, 15);
        mins = 15;
      } else if (mode === 'agentic') {
        const aiPool = bank.filter((q) => ['ch03', 'ch09', 'ch12', 'ch18', 'ch20', 'ch21', 'ch23', 'ch25', 'ch30'].includes(q.slug));
        chosen = shuffle(aiPool).slice(0, 20).concat(PBQ_BANK);
        mins = 25;
      } else if (mode === 'full') {
        chosen = shuffle(bank).slice(0, 50).concat(PBQ_BANK);
        mins = 60;
      } else {
        chosen = shuffle(bank).slice(0, 25).concat(PBQ_BANK);
        mins = 30;
      }

      activeQuestions = chosen;
      userAnswers = {};
      remainingSec = mins * 60;
      setupEl.hidden = true;
      resultsEl.hidden = true;
      runnerEl.hidden = false;

      const letters = ['A', 'B', 'C', 'D'];
      qListEl.innerHTML = activeQuestions.map((q, idx) => `
        <fieldset class="quiz-q-card" data-exam-q="${idx}">
          <legend class="quiz-q-prompt">
            <span class="quiz-q-num">${q.isPbq ? 'PBQ' : 'Q' + (idx + 1)}</span>
            <span>${q.prompt} <span class="exam-domain-tag">${q.domain}</span></span>
          </legend>
          <div class="quiz-opts">
            ${q.options.map((opt, oi) => `
              <label class="quiz-opt">
                <input type="radio" name="exam-q-${idx}" value="${letters[oi]}">
                <span class="quiz-opt-letter" aria-hidden="true">${letters[oi]}</span>
                <span class="quiz-opt-text">${opt}</span>
              </label>`).join('')}
          </div>
        </fieldset>`).join('');

      qListEl.querySelectorAll('input[type="radio"]').forEach((inp) => {
        inp.addEventListener('change', () => {
          const qi = Number(inp.name.replace('exam-q-', ''));
          userAnswers[qi] = inp.value;
          progressEl.textContent = `${Object.keys(userAnswers).length} / ${activeQuestions.length} answered`;
        });
      });

      progressEl.textContent = `0 / ${activeQuestions.length} answered`;
      timerEl.textContent = formatClock(remainingSec);
      clearInterval(timerHandle);
      timerHandle = setInterval(() => {
        remainingSec -= 1;
        timerEl.textContent = formatClock(Math.max(0, remainingSec));
        if (remainingSec <= 0) finishExam();
      }, 1000);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function finishExam() {
      clearInterval(timerHandle);
      runnerEl.hidden = true;
      resultsEl.hidden = false;

      let correct = 0;
      const domainStats = {};
      const missed = [];
      activeQuestions.forEach((q, idx) => {
        const picked = userAnswers[idx] || null;
        const ok = picked === q.answer;
        if (ok) correct += 1;
        else missed.push({ idx: idx + 1, q, picked });
        if (!domainStats[q.domain]) domainStats[q.domain] = { ok: 0, total: 0 };
        domainStats[q.domain].total += 1;
        if (ok) domainStats[q.domain].ok += 1;
      });

      const pct = Math.round((correct / activeQuestions.length) * 100);
      // CompTIA Security+ scaled score equivalent: 100 to 900 (passing = 750 ~ 81%)
      const scaled = Math.round(100 + (correct / activeQuestions.length) * 800);
      const passed = scaled >= 750;

      const domainRows = Object.entries(domainStats).sort().map(([dom, st]) => {
        const dp = Math.round((st.ok / st.total) * 100);
        return `<div class="mastery-part-row">
          <div class="mastery-part-top"><span><strong>${dom}</strong></span><span class="mastery-part-score">${st.ok} / ${st.total} (${dp}%)</span></div>
          <div class="mastery-bar-track"><div class="mastery-bar-fill" style="width:${dp}%"></div></div>
        </div>`;
      }).join('');

      const missedHtml = missed.length === 0
        ? '<p style="color:var(--gw-teal);font-weight:700">Perfect score! Zero missed questions.</p>'
        : missed.map((m) => `<div class="exam-missed-card">
            <div class="exam-missed-head"><strong>#${m.idx} (${m.q.domain})</strong> · Your answer: <code>${m.picked || 'Unanswered'}</code> · Correct: <code>${m.q.answer}</code></div>
            <p>${m.q.prompt}</p>
            <p class="exam-missed-expl"><strong>Rationale:</strong> ${m.q.explanation}</p>
          </div>`).join('');

      resultsEl.innerHTML = `
        <div class="mastery-dashboard">
          <div class="mastery-summary-grid">
            <div class="mastery-kpi">
              <div class="mastery-kpi-label">Raw Score</div>
              <div class="mastery-kpi-value">${correct} / ${activeQuestions.length}</div>
              <div class="mastery-kpi-sub">${pct}% accuracy</div>
            </div>
            <div class="mastery-kpi">
              <div class="mastery-kpi-label">SY0-801 Scaled Equivalent</div>
              <div class="mastery-kpi-value">${scaled} / 900</div>
              <div class="mastery-kpi-sub">${passed ? '✓ Above 750 Passing Target' : 'Target ≥ 750 (81.3%)'}</div>
            </div>
            <div class="mastery-kpi">
              <div class="mastery-kpi-label">Missed Questions</div>
              <div class="mastery-kpi-value">${missed.length}</div>
              <div class="mastery-kpi-sub"><button type="button" class="icon-btn" id="exam-retake-btn" style="margin-top:4px">Take Another Mock Exam</button></div>
            </div>
          </div>
          <h3 style="margin:14px 0 10px">Domain-by-Domain Readiness Breakdown</h3>
          <div class="mastery-part-grid">${domainRows}</div>
        </div>
        <div style="margin-top:24px">
          <h3>Missed Question Review (${missed.length})</h3>
          ${missedHtml}
        </div>`;

      document.getElementById('exam-retake-btn')?.addEventListener('click', () => {
        resultsEl.hidden = true;
        setupEl.hidden = false;
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    examRoot.querySelectorAll('[data-start-exam]').forEach((btn) => {
      btn.addEventListener('click', () => startExam(btn.dataset.startExam));
    });
    document.getElementById('btn-submit-exam')?.addEventListener('click', finishExam);
    document.getElementById('btn-cancel-exam')?.addEventListener('click', () => {
      clearInterval(timerHandle);
      runnerEl.hidden = true;
      setupEl.hidden = false;
    });
  }

  /* ========================================================================
     4. INTERACTIVE ARCHITECTURE & COMPLIANCE AUDITOR (architect.html)
     ======================================================================== */
  const archRoot = document.getElementById('arch-auditor');
  if (archRoot) {
    const VERTICALS = {
      healthcare: {
        name: 'Healthcare · Clinical Prior-Auth & Claims Copilot',
        regs: ['HIPAA Security Rule', 'HITECH Breach Notification', 'FDA SaMD Guidance', 'NIST CSF 2.0'],
      },
      fintech: {
        name: 'FinTech · Treasury & Fraud Dispute Agent',
        regs: ['PCI DSS 4.0', 'SOX ITGCs', 'GLBA Safeguards', 'SEC 4-Day Cyber Disclosure'],
      },
      defense: {
        name: 'Defense / Gov · Acquisition & Engineering RAG Analyst',
        regs: ['NIST SP 800-171 / 800-53 + COSAiS', 'CMMC 2.0', 'DFARS 72-Hr Reporting', 'OMB M-25-21'],
      },
      saas: {
        name: 'Enterprise SaaS · Autonomous L1/L2 Agentic SOC Triage',
        regs: ['SOC 2 Type II', 'ISO/IEC 27001 & 42001', 'EU AI Act High-Risk (2026–2027)', 'NIST AI RMF'],
      },
    };

    const RULES = [
      {
        mod: 'identity',
        always: true,
        reqCtrl: 'oauth',
        id: 'OWASP ASI03 · NIST CAISI',
        csf: 'PR.AA',
        gap: 'Static service-account tokens allow confused-deputy privilege escalation without human attribution.',
        fix: 'Deploy short-lived SPIFFE X.509-SVIDs + RFC 8693 OAuth Token Exchange (Human ∩ Agent Ceiling ∩ Task Intent).',
      },
      {
        mod: 'rag',
        reqCtrl: 'biba',
        id: 'OWASP ASI01 / LLM01 · AML.T0051.001',
        csf: 'PR.DS',
        gap: 'Unpartitioned RAG vector index allows indirect prompt injection from untrusted external documents (Biba violation).',
        fix: 'Enforce Biba trust-tier corpus partitioning, provenance tagging, and untrusted-imperative quarantine.',
      },
      {
        mod: 'mcp',
        reqCtrl: 'pinning',
        id: 'OWASP ASI04 · AML.T0116',
        csf: 'GV.SC',
        gap: 'Unpinned third-party MCP tool descriptors permit silent overnight rug-pulls & credential exfiltration.',
        fix: 'Pin canonical SHA-256 MCP manifest hashes in CycloneDX 1.6 AIBOM and fail-closed on schema drift.',
      },
      {
        mod: 'a2a',
        reqCtrl: 'a2a_sig',
        id: 'OWASP ASI07 / ASI08',
        csf: 'PR.IR',
        gap: 'Unauthenticated inter-agent delegation exposes spoofed peer agents and cascading retry amplification.',
        fix: 'Require mTLS + ECDSA-signed A2A Agent Cards, delegation hop-depth limits, and circuit breakers.',
      },
      {
        mod: 'memory',
        reqCtrl: 'mem_gate',
        id: 'OWASP ASI06 · AML.T0095',
        csf: 'PR.DS',
        gap: 'Unrestricted long-term memory writes allow cross-session persistent preference poisoning.',
        fix: 'Block persistent memory writes during sessions that ingested untrusted sources; attach signed provenance + TTL.',
      },
      {
        mod: 'sandbox',
        reqCtrl: 'microvm',
        id: 'OWASP ASI05',
        csf: 'PR.PS',
        gap: 'Shared-kernel Linux containers expose host escape risks when executing untrusted agent-generated code.',
        fix: 'Isolate code execution in ephemeral Firecracker/gVisor microVMs with read-only rootfs and zero egress.',
      },
      {
        mod: 'public_llm',
        reqCtrl: 'pdp',
        id: 'MITRE ATLAS AML.M0037 / AML.CS0042',
        csf: 'DE.AE',
        gap: 'Direct outbound LLM API access without an external PDP/proxy hides scope drift and Living-off-AI-APIs C2.',
        fix: 'Route all tool & LLM traffic through an external OPA/Rego PDP + AI Egress Proxy with CV < 0.15 beacon telemetry.',
      },
      {
        mod: 'audit',
        always: true,
        reqCtrl: 'worm',
        id: 'NIST SP 800-86 · CSF RS.AN',
        csf: 'DE.CM',
        gap: 'Ephemeral agent sessions without tamper-evident logging lose forensic chain of custody during incidents.',
        fix: 'Stream hash-chained tool-call + RAG provenance ledgers to WORM storage with out-of-band kill switch.',
      },
    ];

    const vertSel = document.getElementById('arch-vertical');
    const modBoxes = [...archRoot.querySelectorAll('[data-arch-mod]')];
    const ctrlBoxes = [...archRoot.querySelectorAll('[data-arch-ctrl]')];
    let lastReport = null;

    function computeAudit() {
      const vertKey = vertSel?.value || 'healthcare';
      const vert = VERTICALS[vertKey];
      const activeMods = new Set(modBoxes.filter((c) => c.checked).map((c) => c.dataset.archMod));
      const activeCtrls = new Set(ctrlBoxes.filter((c) => c.checked).map((c) => c.dataset.archCtrl));

      const applicable = RULES.filter((r) => r.always || activeMods.has(r.mod));
      const mitigated = applicable.filter((r) => activeCtrls.has(r.reqCtrl));
      const gaps = applicable.filter((r) => !activeCtrls.has(r.reqCtrl));
      const score = applicable.length ? Math.round((mitigated.length / applicable.length) * 100) : 100;

      document.getElementById('arch-score-val').textContent = `${score}%`;
      document.getElementById('arch-score-bar').style.width = `${score}%`;
      document.getElementById('arch-mitigated-val').textContent = `${mitigated.length} / ${applicable.length} controls verified`;
      document.getElementById('arch-regs-list').innerHTML = vert.regs.map((r) => `<span class="lab-tag">${r}</span>`).join('');

      const gapsEl = document.getElementById('arch-gaps-list');
      if (!gaps.length) {
        gapsEl.innerHTML = '<div class="sim-verdict is-defended"><strong>✓ ZERO UNMITIGATED TRUST-BOUNDARY GAPS</strong><p>All active architecture modules have matching deterministic controls outside the LLM loop. Ready for Capstone Dossier export!</p></div>';
      } else {
        gapsEl.innerHTML = gaps.map((g) => `<div class="exam-missed-card">
          <div class="exam-missed-head"><strong>UNMITIGATED GAP · ${g.id}</strong> · NIST CSF 2.0 <code>${g.csf}</code></div>
          <p style="margin:4px 0"><strong>Risk:</strong> ${g.gap}</p>
          <p class="exam-missed-expl"><strong>Required Deterministic Control:</strong> ${g.fix}</p>
        </div>`).join('');
      }

      lastReport = {
        generated_at: '2027-01-01',
        course: 'GWU EMSE 6540 Capstone Architecture Spec',
        vertical: vert.name,
        regulatory_drivers: vert.regs,
        active_modules: [...activeMods],
        deployed_controls: [...activeCtrls],
        readiness_score_pct: score,
        mitigated_count: mitigated.length,
        total_applicable: applicable.length,
        open_gaps: gaps.map((g) => ({ framework: g.id, csf: g.csf, risk: g.gap, remediation: g.fix })),
      };
    }

    function exportMarkdown() {
      if (!lastReport) return '';
      const gapLines = lastReport.open_gaps.length
        ? lastReport.open_gaps.map((g, i) => `${i + 1}. **[${g.framework} | CSF ${g.csf}]** ${g.risk}\n   - *Required Control:* ${g.remediation}`).join('\n')
        : '_None — all active trust boundaries have deterministic controls verified._';
      return `# EMSE 6540 Capstone Architecture & Compliance Spec\n\n- **Vertical:** ${lastReport.vertical}\n- **Readiness Score:** ${lastReport.readiness_score_pct}% (${lastReport.mitigated_count}/${lastReport.total_applicable} controls)\n- **Regulatory Drivers:** ${lastReport.regulatory_drivers.join(', ')}\n- **Active Modules:** ${lastReport.active_modules.join(', ') || 'Core Identity + Audit'}\n- **Deployed Deterministic Controls:** ${lastReport.deployed_controls.join(', ') || 'None'}\n\n## Open Trust-Boundary Gaps\n${gapLines}\n`;
    }

    function triggerDownload(filename, text, mime) {
      const blob = new Blob([text], { type: mime });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }

    vertSel?.addEventListener('change', computeAudit);
    modBoxes.forEach((c) => c.addEventListener('change', computeAudit));
    ctrlBoxes.forEach((c) => c.addEventListener('change', computeAudit));
    document.getElementById('arch-enable-all')?.addEventListener('click', () => { ctrlBoxes.forEach((c) => { c.checked = true; }); computeAudit(); });
    document.getElementById('arch-clear-all')?.addEventListener('click', () => { ctrlBoxes.forEach((c) => { c.checked = false; }); computeAudit(); });
    document.getElementById('arch-export-md')?.addEventListener('click', () => triggerDownload('EMSE6540_Capstone_Architecture_Spec.md', exportMarkdown(), 'text/markdown'));
    document.getElementById('arch-export-json')?.addEventListener('click', () => triggerDownload('EMSE6540_Capstone_Architecture_Spec.json', JSON.stringify(lastReport, null, 2), 'application/json'));
    computeAudit();
  }

  /* ========================================================================
     5. SPACED-REPETITION FLASHCARD STUDIO (flashcards.html)
     ======================================================================== */
  const fcRoot = document.getElementById('flashcard-studio');
  if (fcRoot && Array.isArray(window.CYBER_FLASHCARDS)) {
    const FC_KEY = 'cyber_ai_flashcards';
    const allCards = window.CYBER_FLASHCARDS;
    let deck = allCards.slice();
    let idx = 0;
    let flipped = false;
    let activeFilter = 'all';

    function loadProgress() {
      try { return JSON.parse(localStorage.getItem(FC_KEY) || '{}'); } catch { return {}; }
    }
    function saveProgress(obj) {
      try { localStorage.setItem(FC_KEY, JSON.stringify(obj)); } catch {}
    }

    function applyFilter(filterName) {
      activeFilter = filterName;
      const prog = loadProgress();
      if (filterName === 'review') {
        deck = allCards.filter((c) => prog[c.id] !== 'mastered');
      } else if (filterName === 'highyield') {
        deck = allCards.filter((c) => c.cat === 'High-Yield Formula & Framework');
      } else if (filterName === 'glossary') {
        deck = allCards.filter((c) => c.cat === 'Glossary Term');
      } else {
        deck = allCards.slice();
      }
      idx = 0;
      flipped = false;
      fcRoot.querySelectorAll('[data-fc-filter]').forEach((b) => b.classList.toggle('is-active', b.dataset.fcFilter === filterName));
      renderCard();
    }

    function renderCard() {
      const prog = loadProgress();
      const masteredTotal = allCards.filter((c) => prog[c.id] === 'mastered').length;
      document.getElementById('fc-mastered-stat').textContent = `${masteredTotal} / ${allCards.length} mastered`;
      const cardEl = document.getElementById('fc-card');
      const frontEl = document.getElementById('fc-front-text');
      const backEl = document.getElementById('fc-back-text');
      const badgeEl = document.getElementById('fc-cat-badge');
      const posEl = document.getElementById('fc-pos-label');

      if (!deck.length) {
        badgeEl.textContent = 'Deck Complete';
        frontEl.textContent = 'All cards in this filter are mastered!';
        backEl.textContent = 'Switch back to "All Cards" or reset progress to review again.';
        posEl.textContent = '0 / 0';
        cardEl.classList.remove('is-flipped');
        return;
      }

      const cur = deck[idx];
      const status = prog[cur.id] === 'mastered' ? ' · ✓ Mastered' : '';
      badgeEl.textContent = `${cur.cat}${status}`;
      frontEl.textContent = cur.front;
      backEl.textContent = cur.back;
      posEl.textContent = `Card ${idx + 1} of ${deck.length}`;
      cardEl.classList.toggle('is-flipped', flipped);
    }

    const cardBtn = document.getElementById('fc-card');
    cardBtn?.addEventListener('click', () => { flipped = !flipped; renderCard(); });
    document.getElementById('fc-prev')?.addEventListener('click', () => { if (deck.length) { idx = (idx - 1 + deck.length) % deck.length; flipped = false; renderCard(); } });
    document.getElementById('fc-next')?.addEventListener('click', () => { if (deck.length) { idx = (idx + 1) % deck.length; flipped = false; renderCard(); } });
    document.getElementById('fc-shuffle')?.addEventListener('click', () => {
      for (let i = deck.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      idx = 0; flipped = false; renderCard();
    });
    document.getElementById('fc-know')?.addEventListener('click', () => {
      if (!deck.length) return;
      const prog = loadProgress();
      prog[deck[idx].id] = 'mastered';
      saveProgress(prog);
      if (activeFilter === 'review') { deck.splice(idx, 1); if (idx >= deck.length) idx = 0; }
      else { idx = (idx + 1) % deck.length; }
      flipped = false;
      renderCard();
    });
    document.getElementById('fc-again')?.addEventListener('click', () => {
      if (!deck.length) return;
      const prog = loadProgress();
      prog[deck[idx].id] = 'review';
      saveProgress(prog);
      idx = (idx + 1) % deck.length;
      flipped = false;
      renderCard();
    });
    document.getElementById('fc-reset')?.addEventListener('click', () => { saveProgress({}); applyFilter('all'); });
    fcRoot.querySelectorAll('[data-fc-filter]').forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.fcFilter)));

    document.addEventListener('keydown', (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
      if (e.code === 'Space') { e.preventDefault(); flipped = !flipped; renderCard(); }
      else if (e.key === 'ArrowRight' && deck.length) { idx = (idx + 1) % deck.length; flipped = false; renderCard(); }
      else if (e.key === 'ArrowLeft' && deck.length) { idx = (idx - 1 + deck.length) % deck.length; flipped = false; renderCard(); }
    });
    applyFilter('all');
  }

  /* ========================================================================
     6. INCIDENT POST-MORTEM CASEBOOK FILTER (cases.html)
     ======================================================================== */
  const casesRoot = document.getElementById('casebook-app');
  if (casesRoot) {
    const cards = [...casesRoot.querySelectorAll('[data-case-era]')];
    const btns = [...casesRoot.querySelectorAll('[data-case-filter]')];
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.caseFilter;
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));
        cards.forEach((c) => { c.hidden = !(f === 'all' || c.dataset.caseEra === f); });
      });
    });
  }

  /* ========================================================================
     7. INTERACTIVE DEFENSIVE VERIFICATION SANDBOX (ctf.html)
     ======================================================================== */
  const ctfRoot = document.getElementById('ctf-sandbox');
  if (ctfRoot) {
    const CTF_KEY = 'cyber_ai_ctf';
    const cards = [...ctfRoot.querySelectorAll('[data-ctf-id]')];
    const scoreEl = document.getElementById('ctf-score-pill');
    const badgeEl = document.getElementById('ctf-completion-badge');

    function loadCtf() {
      try { return JSON.parse(localStorage.getItem(CTF_KEY) || '{}'); } catch { return {}; }
    }
    function saveCtf(obj) {
      try { localStorage.setItem(CTF_KEY, JSON.stringify(obj)); } catch {}
    }

    function updateSummary() {
      const state = loadCtf();
      const solved = cards.filter((c) => state[c.dataset.ctfId] === true).length;
      if (scoreEl) scoreEl.textContent = `${solved} / ${cards.length} missions verified`;
      if (badgeEl) badgeEl.hidden = solved < cards.length;
    }

    cards.forEach((card) => {
      const id = card.dataset.ctfId;
      const ans = card.dataset.ctfAnswer;
      const fb = card.querySelector('.ctf-feedback');
      const okMsg = card.dataset.ctfOk || 'Verified!';
      const badMsg = card.dataset.ctfBad || 'Not quite — inspect the trust boundary or telemetry artifact again.';
      const state = loadCtf();

      if (state[id] === true) {
        card.classList.add('is-solved');
        if (fb) {
          fb.hidden = false;
          fb.className = 'ctf-feedback is-correct';
          fb.textContent = `✓ VERIFIED — ${okMsg}`;
        }
      }

      card.querySelectorAll('[data-ctf-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = btn.dataset.ctfOpt;
          card.querySelectorAll('[data-ctf-opt]').forEach((b) => b.classList.remove('is-selected-ok', 'is-selected-bad'));
          if (picked === ans) {
            btn.classList.add('is-selected-ok');
            card.classList.add('is-solved');
            const cur = loadCtf();
            cur[id] = true;
            saveCtf(cur);
            if (fb) {
              fb.hidden = false;
              fb.className = 'ctf-feedback is-correct';
              fb.textContent = `✓ VERIFIED — ${okMsg}`;
            }
          } else {
            btn.classList.add('is-selected-bad');
            if (fb) {
              fb.hidden = false;
              fb.className = 'ctf-feedback is-wrong';
              fb.textContent = `✕ RETRY — ${badMsg}`;
            }
          }
          updateSummary();
        });
      });
    });

    document.getElementById('ctf-reset-btn')?.addEventListener('click', () => {
      saveCtf({});
      cards.forEach((card) => {
        card.classList.remove('is-solved');
        card.querySelectorAll('[data-ctf-opt]').forEach((b) => b.classList.remove('is-selected-ok', 'is-selected-bad'));
        const fb = card.querySelector('.ctf-feedback');
        if (fb) { fb.hidden = true; fb.textContent = ''; }
      });
      updateSummary();
    });

    updateSummary();
  }

  /* ========================================================================
     8. OWASP ASI x MITRE ATLAS COVERAGE MATRIX FILTER (matrix.html)
     ======================================================================== */
  const matrixRoot = document.getElementById('coverage-matrix');
  if (matrixRoot) {
    const rows = [...matrixRoot.querySelectorAll('tbody tr[data-matrix-cat]')];
    const btns = [...matrixRoot.querySelectorAll('[data-matrix-filter]')];
    const searchEl = document.getElementById('matrix-search');
    const countEl = document.getElementById('matrix-count');
    let activeCat = 'all';

    function applyMatrixFilter() {
      const q = (searchEl?.value || '').trim().toLowerCase();
      let visible = 0;
      rows.forEach((tr) => {
        const catOk = activeCat === 'all' || tr.dataset.matrixCat === activeCat;
        const txtOk = !q || tr.textContent.toLowerCase().includes(q);
        const show = catOk && txtOk;
        tr.hidden = !show;
        if (show) visible += 1;
      });
      if (countEl) countEl.textContent = `Showing ${visible} of ${rows.length} threat controls`;
    }

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.matrixFilter;
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));
        applyMatrixFilter();
      });
    });
    searchEl?.addEventListener('input', applyMatrixFilter);
    applyMatrixFilter();
  }
})();
