/* ==========================================================================
   EMSE 6540 Interactive Cybersecurity & Agentic AI Visualizer Studio
   10 Live SVG Labs covering all 30 chapters (ch01..ch30) — mounts all 10 on
   visualizers.html AND embeds the matching chapter visualizer inside ch01..ch30.
   ========================================================================== */
(function () {
  const NAVY = '#033C5A';
  const TEAL = '#0B5D6B';
  const GOLD = '#AA9868';
  const AMBER = '#D97706';
  const RED = '#B91C1C';
  const GREEN = '#15803D';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function sliderHtml(id, label, min, max, step, val, valText) {
    return `<div class="calc-field">
      <div class="calc-field-top"><span>${label}</span><span id="${id}-val">${valText}</span></div>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">
    </div>`;
  }

  function selectHtml(id, label, options) {
    return `<div class="calc-field">
      <div class="calc-field-top"><span>${label}</span></div>
      <select id="${id}">${options.map((o) => `<option value="${o.v}"${o.sel ? ' selected' : ''}>${o.t}</option>`).join('')}</select>
    </div>`;
  }

  const LABS = [
    /* 1. Time-Based Security & Defense-in-Depth Timeline (Ch. 1, 2, 10) */
    {
      id: 'viz-pdr',
      group: 'foundations',
      chapters: ['ch01', 'ch02', 'ch10'],
      badge: 'Ch. 1, 2, 10',
      href: 'chapters/ch02.html',
      title: 'Time-Based Security Race: Protection (P) vs. D + R',
      subtitle: 'Race physical & logical barrier delay P against attacker dwell time (Detection D + Response R).',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}p`, 'Protection Barrier Delay (P)', 5, 180, 5, 65, '65 min') +
          sliderHtml(`${pfx}d`, 'Mean Time to Detect (D)', 1, 120, 1, 25, '25 min') +
          sliderHtml(`${pfx}r`, 'Mean Time to Respond & Contain (R)', 1, 120, 1, 20, '20 min') +
          `<svg id="${pfx}svg" viewBox="0 0 320 112" class="viz-svg" aria-label="Time-based security race timeline"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const pEl = document.getElementById(`${pfx}p`), dEl = document.getElementById(`${pfx}d`), rEl = document.getElementById(`${pfx}r`);
        const update = () => {
          const P = Number(pEl.value), D = Number(dEl.value), R = Number(rEl.value);
          document.getElementById(`${pfx}p-val`).textContent = `${P} min`;
          document.getElementById(`${pfx}d-val`).textContent = `${D} min`;
          document.getElementById(`${pfx}r-val`).textContent = `${R} min`;
          const maxT = Math.max(P, D + R, 60);
          const toW = (v) => (v / maxT) * 240;
          const margin = P - (D + R);
          const safe = margin > 0;
          document.getElementById(`${pfx}svg`).innerHTML = `
            <text x="12" y="20" font-size="9" fill="currentColor" font-weight="700">Barrier P</text>
            <rect x="68" y="10" width="240" height="18" rx="4" fill="currentColor" fill-opacity="0.08"/>
            <rect x="68" y="10" width="${toW(P).toFixed(1)}" height="18" rx="4" fill="${TEAL}"/>
            <text x="${(74 + Math.min(190, toW(P))).toFixed(1)}" y="23" font-size="8.5" fill="${TEAL}" font-weight="700">${P}m</text>
            <text x="12" y="54" font-size="9" fill="currentColor" font-weight="700">D + R</text>
            <rect x="68" y="44" width="240" height="18" rx="4" fill="currentColor" fill-opacity="0.08"/>
            <rect x="68" y="44" width="${toW(D).toFixed(1)}" height="18" rx="3" fill="${AMBER}"/>
            <rect x="${(68 + toW(D)).toFixed(1)}" y="44" width="${toW(R).toFixed(1)}" height="18" rx="3" fill="${RED}"/>
            <line x1="${(68 + toW(P)).toFixed(1)}" y1="6" x2="${(68 + toW(P)).toFixed(1)}" y2="72" stroke="${safe ? GREEN : RED}" stroke-width="2" stroke-dasharray="3,2"/>
            <text x="68" y="92" font-size="8.5" fill="currentColor" opacity="0.8">■ P (${P}m) &nbsp; ■ Detect D (${D}m) &nbsp; ■ Respond R (${R}m) &nbsp; | Margin: ${margin >= 0 ? '+' : ''}${margin}m</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (safe ? 'is-ok' : 'is-bad');
          banner.innerHTML = safe
            ? `<strong>Defended (P &gt; D + R):</strong> +${margin} min safety margin before attacker breaches core asset.`
            : `<strong>Exposure Window (${Math.abs(margin)} min):</strong> Attacker beats containment — automate SOAR response or add layered delay!`;
        };
        [pEl, dEl, rEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 2. Agentic Trust Boundary & Prompt Injection Blast Radius (Ch. 3, 20, 21) */
    {
      id: 'viz-agent',
      group: 'agentic',
      chapters: ['ch03', 'ch20', 'ch21'],
      badge: 'Ch. 3, 20, 21',
      href: 'chapters/ch21.html',
      title: 'Agentic Trust Boundary & Prompt Injection Flow',
      subtitle: 'Toggle CaMeL dual-LLM separation, MCP least-privilege scopes, and human-in-the-loop approval to sever exfiltration.',
      mount(el, pfx) {
        el.innerHTML =
          selectHtml(`${pfx}sep`, 'Data / Control Plane Isolation', [
            { v: '0', t: 'None — Single LLM reads untrusted docs + calls tools', sel: true },
            { v: '1', t: 'Input Classifier Guardrail Only (heuristic filter)' },
            { v: '2', t: 'CaMeL Dual-LLM (Privileged Planner + Quarantined Reader)' },
          ]) +
          sliderHtml(`${pfx}scope`, 'MCP Tool Privileges Granted', 1, 5, 1, 4, '4 / 5 (Write + External Egress)') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="Agentic prompt injection dataflow graph"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const sepEl = document.getElementById(`${pfx}sep`), scEl = document.getElementById(`${pfx}scope`);
        const update = () => {
          const sep = Number(sepEl.value), scope = Number(scEl.value);
          const scopeNames = ['Read-Only', 'Read + Draft', 'Internal API', 'Write + Egress', 'Full Admin Shell'];
          document.getElementById(`${pfx}scope-val`).textContent = `${scope}/5 (${scopeNames[scope - 1]})`;
          const breachProb = Math.max(2, Math.min(96, Math.round((sep === 0 ? 78 : sep === 1 ? 34 : 6) * (0.4 + 0.16 * scope))));
          const blocked = breachProb <= 15;
          const edgeCol = blocked ? GREEN : breachProb <= 45 ? AMBER : RED;
          document.getElementById(`${pfx}svg`).innerHTML = `
            <rect x="8" y="38" width="62" height="36" rx="5" fill="${AMBER}" fill-opacity="0.18" stroke="${AMBER}" stroke-width="1.6"/>
            <text x="39" y="54" text-anchor="middle" font-size="8" fill="currentColor" font-weight="700">Untrusted</text>
            <text x="39" y="66" text-anchor="middle" font-size="7.5" fill="currentColor">RAG / Email</text>
            <line x1="70" y1="56" x2="96" y2="56" stroke="${edgeCol}" stroke-width="2.4"/>
            <rect x="96" y="34" width="64" height="44" rx="5" fill="${NAVY}" stroke="${NAVY}"/>
            <text x="128" y="53" text-anchor="middle" font-size="8.5" fill="#fff" font-weight="700">${sep === 2 ? 'Dual-LLM' : 'Agent LLM'}</text>
            <text x="128" y="66" text-anchor="middle" font-size="7.5" fill="#E2E8F0">${sep === 2 ? 'Quarantined' : 'Shared Ctx'}</text>
            <line x1="160" y1="56" x2="188" y2="56" stroke="${edgeCol}" stroke-width="2.4" stroke-dasharray="${blocked ? '4,3' : ''}"/>
            <rect x="188" y="38" width="52" height="36" rx="5" fill="${blocked ? GREEN : RED}" fill-opacity="0.16" stroke="${blocked ? GREEN : RED}" stroke-width="1.6"/>
            <text x="214" y="54" text-anchor="middle" font-size="8" fill="currentColor" font-weight="700">Policy</text>
            <text x="214" y="66" text-anchor="middle" font-size="7.5" fill="${blocked ? GREEN : RED}" font-weight="700">${blocked ? 'BLOCKED' : 'BYPASS'}</text>
            <line x1="240" y1="56" x2="262" y2="56" stroke="${edgeCol}" stroke-width="2.2" stroke-dasharray="${blocked ? '2,3' : ''}"/>
            <rect x="262" y="38" width="50" height="36" rx="5" fill="${TEAL}" fill-opacity="0.15" stroke="${TEAL}" stroke-width="1.5"/>
            <text x="287" y="54" text-anchor="middle" font-size="8" fill="currentColor" font-weight="700">MCP</text>
            <text x="287" y="66" text-anchor="middle" font-size="7" fill="currentColor">Lvl ${scope}/5</text>
            <text x="160" y="106" text-anchor="middle" font-size="8.5" fill="${edgeCol}" font-weight="700">Simulated Indirect Prompt-Injection Success Risk: ${breachProb}%</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (blocked ? 'is-ok' : 'is-bad');
          banner.innerHTML = blocked
            ? `<strong>Contained (${breachProb}% residual risk):</strong> Architectural isolation + scoped MCP tools enforce OWASP ASI01/ASI02.`
            : `<strong>High Exfiltration Risk (${breachProb}%):</strong> Enable CaMeL dual-LLM separation and trim tool privileges to Read-Only/Draft!`;
        };
        [sepEl, scEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 3. Password Entropy, Key Strength & Grover Quantum Impact (Ch. 5, 6, 7) */
    {
      id: 'viz-crypto',
      group: 'crypto',
      chapters: ['ch05', 'ch06', 'ch07'],
      badge: 'Ch. 5, 6, 7',
      href: 'chapters/ch06.html',
      title: 'Entropy, Brute-Force Strength & Grover Quantum Halving',
      subtitle: 'Compare password/key bit entropy against offline GPU cracking (10¹¹/s) and Grover’s √N quantum speedup.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}len`, 'Passphrase / Secret Length (chars)', 6, 28, 1, 14, '14 chars') +
          selectHtml(`${pfx}set`, 'Character Alphabet / Key Space', [
            { v: '26', t: 'Lowercase only (26 — ~4.7 bits/char)' },
            { v: '62', t: 'Alphanumeric (62 — ~5.95 bits/char)' },
            { v: '94', t: 'Full Printable ASCII (94 — ~6.55 bits/char)', sel: true },
            { v: '7776', t: 'EFF Diceware Words (7,776 — 12.9 bits/word)' },
          ]) +
          `<svg id="${pfx}svg" viewBox="0 0 320 108" class="viz-svg" aria-label="Classical vs quantum entropy security bar"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const lEl = document.getElementById(`${pfx}len`), sEl = document.getElementById(`${pfx}set`);
        const update = () => {
          const len = Number(lEl.value), setSz = Number(sEl.value);
          const unit = setSz === 7776 ? 'words' : 'chars';
          const effLen = setSz === 7776 ? Math.min(10, Math.max(3, Math.round(len / 2.5))) : len;
          document.getElementById(`${pfx}len-val`).textContent = `${effLen} ${unit}`;
          const bits = effLen * Math.log2(setSz);
          const quantumBits = bits / 2;
          const clW = Math.min(220, (bits / 256) * 220);
          const qW = Math.min(220, (quantumBits / 256) * 220);
          const thresh128 = (128 / 256) * 220;
          const safe = bits >= 80;
          document.getElementById(`${pfx}svg`).innerHTML = `
            <text x="10" y="24" font-size="8.5" fill="currentColor" font-weight="700">Classical Bits</text>
            <rect x="84" y="13" width="220" height="16" rx="4" fill="currentColor" fill-opacity="0.09"/>
            <rect x="84" y="13" width="${clW.toFixed(1)}" height="16" rx="4" fill="${bits >= 128 ? GREEN : bits >= 80 ? TEAL : RED}"/>
            <text x="88" y="24" font-size="8.5" fill="${clW > 54 ? '#fff' : 'currentColor'}" font-weight="700">${bits.toFixed(0)} bits</text>
            <text x="10" y="58" font-size="8.5" fill="currentColor" font-weight="700">Grover (÷2)</text>
            <rect x="84" y="47" width="220" height="16" rx="4" fill="currentColor" fill-opacity="0.09"/>
            <rect x="84" y="47" width="${qW.toFixed(1)}" height="16" rx="4" fill="${quantumBits >= 128 ? GREEN : AMBER}"/>
            <text x="88" y="58" font-size="8.5" fill="${qW > 54 ? '#fff' : 'currentColor'}" font-weight="700">${quantumBits.toFixed(0)} q-bits</text>
            <line x1="${(84 + thresh128).toFixed(1)}" y1="8" x2="${(84 + thresh128).toFixed(1)}" y2="72" stroke="${NAVY}" stroke-width="1.6" stroke-dasharray="3,2"/>
            <text x="${(84 + thresh128).toFixed(1)}" y="88" text-anchor="middle" font-size="8.5" fill="${NAVY}" font-weight="700">128-bit PQ Benchmark</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (safe ? 'is-ok' : 'is-bad');
          banner.innerHTML = `<strong>Classical Entropy:</strong> ${bits.toFixed(1)} bits &nbsp;|&nbsp; <strong>Post-Grover Security:</strong> ${quantumBits.toFixed(1)} bits (${bits >= 128 ? 'AES-128+ equivalent' : safe ? 'Strong human credential' : 'Crackable by GPU rigs!'})`;
        };
        [lEl, sEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 4. PKI Certificate Chain & Post-Quantum TLS MTU Budget (Ch. 8, 17) */
    {
      id: 'viz-pqc',
      group: 'crypto',
      chapters: ['ch08', 'ch17'],
      badge: 'Ch. 8, 17',
      href: 'chapters/ch08.html',
      title: 'Post-Quantum TLS 1.3 & X.509 Handshake MTU Budget',
      subtitle: 'Compare Classical ECDSA vs. Hybrid ML-KEM-768/ML-DSA-65 vs. CNSA 2.0 handshake byte inflation across TCP packets.',
      mount(el, pfx) {
        el.innerHTML =
          selectHtml(`${pfx}suite`, 'TLS 1.3 Key Exchange + Signature Suite', [
            { v: 'cl', t: 'Classical (X25519 + ECDSA P-256)' },
            { v: 'hyb', t: '2027 Hybrid PQC (X25519MLKEM768 + ML-DSA-65)', sel: true },
            { v: 'cnsa', t: 'Full CNSA 2.0 (ML-KEM-1024 + ML-DSA-87)' },
          ]) +
          sliderHtml(`${pfx}depth`, 'Certificate Chain Depth', 1, 5, 1, 3, '3 certs') +
          `<svg id="${pfx}svg" viewBox="0 0 320 104" class="viz-svg" aria-label="TLS handshake size vs TCP IW10"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const sEl = document.getElementById(`${pfx}suite`), dEl = document.getElementById(`${pfx}depth`);
        const SUITES = { cl: { kex: 64, cert: 750, name: 'Classical' }, hyb: { kex: 2304, cert: 5400, name: 'Hybrid PQC' }, cnsa: { kex: 3136, cert: 7400, name: 'CNSA 2.0' } };
        const update = () => {
          const st = SUITES[sEl.value], depth = Number(dEl.value);
          document.getElementById(`${pfx}depth-val`).textContent = `${depth} cert${depth > 1 ? 's' : ''}`;
          const bytes = st.kex + depth * st.cert;
          const mss = 1460, iw10 = 14600;
          const pkts = Math.ceil(bytes / mss);
          const extraRtt = bytes > iw10;
          const barW = Math.min(260, (bytes / 42000) * 260);
          const iwX = 24 + (iw10 / 42000) * 260;
          document.getElementById(`${pfx}svg`).innerHTML = `
            <text x="24" y="20" font-size="9" fill="currentColor" font-weight="700">Handshake Payload: ${(bytes / 1024).toFixed(1)} KB (${pkts} TCP segments)</text>
            <rect x="24" y="30" width="260" height="24" rx="4" fill="currentColor" fill-opacity="0.09"/>
            <rect x="24" y="30" width="${barW.toFixed(1)}" height="24" rx="4" fill="${extraRtt ? AMBER : TEAL}"/>
            <line x1="${iwX.toFixed(1)}" y1="24" x2="${iwX.toFixed(1)}" y2="62" stroke="${RED}" stroke-width="2" stroke-dasharray="3,2"/>
            <text x="${iwX.toFixed(1)}" y="78" text-anchor="middle" font-size="8.5" fill="${RED}" font-weight="700">TCP IW10 Limit (14.6 KB)</text>
            <text x="24" y="94" font-size="8" fill="currentColor" opacity="0.78">Key Share: ${st.kex} B · Chain (${depth}×${st.cert} B): ${(depth * st.cert).toLocaleString()} B</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (extraRtt ? 'is-bad' : 'is-ok');
          banner.innerHTML = extraRtt
            ? `<strong>+1 Extra RTT Penalty:</strong> ${(bytes / 1024).toFixed(1)} KB exceeds TCP IW10 (14.6 KB) — compress certs (RFC 8879) or shorten chain!`
            : `<strong>Single-Flight Fast Handshake:</strong> ${(bytes / 1024).toFixed(1)} KB fits cleanly inside TCP IW10 (${pkts} packets).`;
        };
        [sEl, dEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 5. Zero Trust Identity, MFA & Lateral Movement Graph (Ch. 9, 11, 12) */
    {
      id: 'viz-zt',
      group: 'infra',
      chapters: ['ch09', 'ch11', 'ch12'],
      badge: 'Ch. 9, 11, 12',
      href: 'chapters/ch12.html',
      title: 'Zero Trust Micro-Segmentation & Lateral Blast Radius',
      subtitle: 'Increase micro-segmentation zones and enforce FIDO2/mTLS to collapse reachable internal hosts after initial compromise.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}seg`, 'Micro-Segmentation Maturity (1–5)', 1, 5, 1, 3, 'Level 3 (VLAN + Policy)') +
          selectHtml(`${pfx}mfa`, 'Identity Verification', [
            { v: '0', t: 'Static Password / Long-Lived API Key' },
            { v: '1', t: 'Push MFA + Role-Based Access', sel: true },
            { v: '2', t: 'Phishing-Resistant FIDO2 + Short-Lived SPIFFE mTLS' },
          ]) +
          `<svg id="${pfx}svg" viewBox="0 0 320 116" class="viz-svg" aria-label="Lateral movement blast radius network"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const sEl = document.getElementById(`${pfx}seg`), mEl = document.getElementById(`${pfx}mfa`);
        const update = () => {
          const seg = Number(sEl.value), mfa = Number(mEl.value);
          document.getElementById(`${pfx}seg-val`).textContent = `Level ${seg} / 5`;
          const totalHosts = 12;
          const reachable = Math.max(1, Math.min(totalHosts, Math.round(totalHosts * (1.15 - seg * 0.19) * (mfa === 2 ? 0.5 : mfa === 1 ? 0.8 : 1.1))));
          let svg = '';
          const pts = Array.from({ length: totalHosts }, (_, i) => ({
            x: 34 + (i % 6) * 50,
            y: 32 + Math.floor(i / 6) * 48,
          }));
          // Draw links from compromised node 0 to reachable nodes
          for (let i = 1; i < reachable; i += 1) {
            svg += `<line x1="${pts[0].x}" y1="${pts[0].y}" x2="${pts[i].x}" y2="${pts[i].y}" stroke="${RED}" stroke-opacity="0.45" stroke-width="1.6"/>`;
          }
          pts.forEach((p, i) => {
            const fill = i === 0 ? RED : i < reachable ? AMBER : GREEN;
            svg += `<circle cx="${p.x}" cy="${p.y}" r="11" fill="${fill}" stroke="#fff" stroke-width="1.4"/>` +
              `<text x="${p.x}" y="${p.y + 3.5}" text-anchor="middle" font-size="8" fill="#fff" font-weight="700">${i === 0 ? 'P0' : 'H' + i}</text>`;
          });
          svg += `<text x="160" y="108" text-anchor="middle" font-size="8.5" fill="currentColor" font-weight="700">Reachable Blast Radius: ${reachable} / ${totalHosts} hosts (${Math.round((reachable / totalHosts) * 100)}%)</text>`;
          document.getElementById(`${pfx}svg`).innerHTML = svg;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (reachable <= 2 ? 'is-ok' : 'is-bad');
          banner.innerHTML = reachable <= 2
            ? `<strong>Zero Trust Contained (${reachable}/12 hosts):</strong> Lateral movement blocked at workload boundary.`
            : `<strong>Lateral Exposure (${reachable}/12 hosts):</strong> Attacker pivots across flat east-west trust — enforce SPIFFE mTLS & micro-segmentation!`;
        };
        [sEl, mEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 6. Cloud, Container & Edge Defense-in-Depth Rings (Ch. 13, 14, 15) */
    {
      id: 'viz-cloud',
      group: 'infra',
      chapters: ['ch13', 'ch14', 'ch15'],
      badge: 'Ch. 13, 14, 15',
      href: 'chapters/ch14.html',
      title: 'Container Sandbox Isolation & Defense-in-Depth Rings',
      subtitle: 'Compare root Docker containers against rootless distroless + gVisor/Firecracker microVM isolation.',
      mount(el, pfx) {
        el.innerHTML =
          selectHtml(`${pfx}rt`, 'Workload Runtime Isolation', [
            { v: '1', t: 'Privileged Root Container (shared host kernel)' },
            { v: '2', t: 'Rootless Distroless + Seccomp-BPF + Read-Only FS', sel: true },
            { v: '3', t: 'Hardened MicroVM (Firecracker / Kata / gVisor)' },
          ]) +
          sliderHtml(`${pfx}patch`, 'Critical CVE Patch Window (days)', 1, 90, 1, 14, '14 days') +
          `<svg id="${pfx}svg" viewBox="0 0 320 116" class="viz-svg" aria-label="Defense in depth concentric rings"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const rtEl = document.getElementById(`${pfx}rt`), pEl = document.getElementById(`${pfx}patch`);
        const update = () => {
          const rt = Number(rtEl.value), days = Number(pEl.value);
          document.getElementById(`${pfx}patch-val`).textContent = `${days} days`;
          const escapeRisk = Math.min(95, Math.max(4, Math.round((rt === 1 ? 65 : rt === 2 ? 22 : 6) + days * 0.32)));
          const cx = 82, cy = 58;
          const col1 = rt >= 3 ? GREEN : rt === 2 ? TEAL : RED;
          const col2 = days <= 14 ? TEAL : AMBER;
          document.getElementById(`${pfx}svg`).innerHTML = `
            <circle cx="${cx}" cy="${cy}" r="48" fill="${col2}" fill-opacity="0.14" stroke="${col2}" stroke-width="1.8"/>
            <circle cx="${cx}" cy="${cy}" r="33" fill="${col1}" fill-opacity="0.18" stroke="${col1}" stroke-width="2"/>
            <circle cx="${cx}" cy="${cy}" r="18" fill="${NAVY}"/>
            <text x="${cx}" y="${cy + 3}" text-anchor="middle" font-size="8" fill="#fff" font-weight="700">Agent</text>
            <text x="148" y="30" font-size="9.5" fill="${NAVY}" font-weight="700">Runtime Tier: ${rt === 3 ? 'MicroVM' : rt === 2 ? 'Seccomp' : 'Root'}</text>
            <text x="148" y="50" font-size="9" fill="currentColor">Kernel Escape Exposure: <tspan font-weight="700" fill="${escapeRisk > 35 ? RED : GREEN}">${escapeRisk}%</tspan></text>
            <text x="148" y="70" font-size="8.5" fill="currentColor" opacity="0.8">Patch SLA: ${days}d (${days <= 14 ? 'CISA KEV compliant' : 'Exceeds 14d KEV'})</text>
            <text x="148" y="90" font-size="8.5" fill="${TEAL}" font-weight="700">Outer Ring: Network · Mid: Sandbox</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (escapeRisk <= 28 ? 'is-ok' : 'is-bad');
          banner.innerHTML = escapeRisk <= 28
            ? `<strong>Hardened Workload (${escapeRisk}% risk):</strong> Strong kernel boundary + rapid patching protect agent code execution.`
            : `<strong>Elevated Breakout Risk (${escapeRisk}%):</strong> Untrusted LLM code execution requires microVM isolation and ≤14-day KEV patching.`;
        };
        [rtEl, pEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 7. Supply Chain SBOM & Compound Fleet Risk (Ch. 16, 18, 19) */
    {
      id: 'viz-sbom',
      group: 'agentic',
      chapters: ['ch16', 'ch18', 'ch19'],
      badge: 'Ch. 16, 18, 19',
      href: 'chapters/ch18.html',
      title: 'Supply-Chain & Compound Fleet Risk: 1 − (1 − p)ⁿ',
      subtitle: 'See how a tiny per-package or per-agent annual vulnerability probability p compounds rapidly across n dependencies.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}n`, 'Packages / Exposed Agents (n)', 5, 200, 5, 60, 'n = 60') +
          sliderHtml(`${pfx}p`, 'Per-Unit Annual Exploit Rate (p)', 0.2, 8.0, 0.2, 2.0, '2.0% / yr') +
          `<svg id="${pfx}svg" viewBox="0 0 320 116" class="viz-svg" aria-label="Compound fleet risk curve"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const nEl = document.getElementById(`${pfx}n`), pEl = document.getElementById(`${pfx}p`);
        const update = () => {
          const n = Number(nEl.value), p = Number(pEl.value) / 100;
          document.getElementById(`${pfx}n-val`).textContent = `${n} units`;
          document.getElementById(`${pfx}p-val`).textContent = `${(p * 100).toFixed(1)}% / yr`;
          const riskAt = (k) => 1 - Math.pow(1 - p, k);
          const curR = riskAt(n);
          const W = 320, H = 116, padL = 26, padR = 14, padT = 16, padB = 22;
          const pts = Array.from({ length: 41 }, (_, i) => {
            const k = (i / 40) * 200;
            return `${(padL + (k / 200) * (W - padL - padR)).toFixed(1)},${(H - padB - riskAt(k) * (H - padT - padB)).toFixed(1)}`;
          }).join(' ');
          const cx = padL + (n / 200) * (W - padL - padR), cy = H - padB - curR * (H - padT - padB);
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
            <polyline fill="none" stroke="${RED}" stroke-width="2.5" points="${pts}"/>
            <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" fill="${RED}" stroke="#fff" stroke-width="1.5"/>
            <text x="${padL + 2}" y="12" font-size="8.5" fill="${RED}" font-weight="700">— Fleet/SBOM Incident Probability = ${(curR * 100).toFixed(1)}%</text>
            <text x="${padL}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">n = 0</text>
            <text x="${W - 44}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">n = 200</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (curR < 0.35 ? 'is-ok' : 'is-bad');
          banner.innerHTML = `<strong>Aggregate Annual Breach Probability:</strong> ${(curR * 100).toFixed(1)}% across ${n} dependencies — prune unused packages & pin signed SBOM digests!`;
        };
        [nEl, pEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 8. SOC Alert Bayes Precision & Agentic Triage (Ch. 22, 23) */
    {
      id: 'viz-soc',
      group: 'ops',
      chapters: ['ch22', 'ch23'],
      badge: 'Ch. 22, 23',
      href: 'chapters/ch23.html',
      title: 'SOC Base-Rate Fallacy (Bayes) & Agentic Triage',
      subtitle: 'See why a 99%-accurate SIEM still floods analysts with false positives when true attack prevalence π is tiny.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}prev`, 'True Attack Prevalence (π)', 0.05, 3.0, 0.05, 0.2, '0.20%') +
          sliderHtml(`${pfx}fpr`, 'Detector False Positive Rate (FPR)', 0.05, 5.0, 0.05, 1.0, '1.00%') +
          `<svg id="${pfx}svg" viewBox="0 0 320 104" class="viz-svg" aria-label="SOC true vs false positive alert split"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const prEl = document.getElementById(`${pfx}prev`), fEl = document.getElementById(`${pfx}fpr`);
        const update = () => {
          const prev = Number(prEl.value) / 100, fpr = Number(fEl.value) / 100, tpr = 0.99;
          document.getElementById(`${pfx}prev-val`).textContent = `${(prev * 100).toFixed(2)}%`;
          document.getElementById(`${pfx}fpr-val`).textContent = `${(fpr * 100).toFixed(2)}%`;
          const tp = prev * tpr, fp = (1 - prev) * fpr;
          const ppv = (tp / (tp + fp)) * 100;
          const fpPct = 100 - ppv;
          const tpW = (ppv / 100) * 268;
          document.getElementById(`${pfx}svg`).innerHTML = `
            <text x="24" y="20" font-size="9" fill="currentColor" font-weight="700">Composition of 100 SIEM Alerts (TPR = 99%)</text>
            <rect x="24" y="30" width="${tpW.toFixed(1)}" height="28" rx="4" fill="${GREEN}"/>
            <rect x="${(24 + tpW).toFixed(1)}" y="30" width="${(268 - tpW).toFixed(1)}" height="28" rx="4" fill="${AMBER}"/>
            <text x="24" y="76" font-size="8.5" fill="${GREEN}" font-weight="700">■ True Attacks: ${ppv.toFixed(1)}%</text>
            <text x="166" y="76" font-size="8.5" fill="${AMBER}" font-weight="700">■ False Alarms: ${fpPct.toFixed(1)}%</text>
            <text x="24" y="94" font-size="8" fill="currentColor" opacity="0.78">Per 10,000 events: ${(tp * 10000).toFixed(0)} true hits vs. ${(fp * 10000).toFixed(0)} false alerts</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (ppv >= 40 ? 'is-ok' : 'is-bad');
          banner.innerHTML = `<strong>Posterior Precision P(Attack | Alert):</strong> ${ppv.toFixed(1)}% — ${ppv < 25 ? 'Alert fatigue! Cut FPR 10× with Agentic SOC correlation.' : 'High-signal actionable SOC queue.'}`;
        };
        [prEl, fEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 9. Incident Response, Forensics & RTO / RPO Resilience (Ch. 24, 25, 26) */
    {
      id: 'viz-ir',
      group: 'ops',
      chapters: ['ch24', 'ch25', 'ch26'],
      badge: 'Ch. 24, 25, 26',
      href: 'chapters/ch26.html',
      title: 'Incident Resilience Timeline: RPO Data Loss & RTO Downtime',
      subtitle: 'Balance immutable snapshot interval (RPO) against automated failover speed (RTO) during a ransomware outage.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}rpo`, 'Backup Interval / RPO (hours)', 0.5, 24, 0.5, 4, '4.0 hr RPO') +
          sliderHtml(`${pfx}rto`, 'Failover Recovery / RTO (hours)', 0.5, 24, 0.5, 6, '6.0 hr RTO') +
          `<svg id="${pfx}svg" viewBox="0 0 320 108" class="viz-svg" aria-label="RPO and RTO resilience timeline"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const rpoEl = document.getElementById(`${pfx}rpo`), rtoEl = document.getElementById(`${pfx}rto`);
        const update = () => {
          const rpo = Number(rpoEl.value), rto = Number(rtoEl.value);
          document.getElementById(`${pfx}rpo-val`).textContent = `${rpo.toFixed(1)} hrs`;
          document.getElementById(`${pfx}rto-val`).textContent = `${rto.toFixed(1)} hrs`;
          const mid = 160, scale = 5.4;
          const rpoW = rpo * scale, rtoW = rto * scale;
          const hourlyCostK = 35;
          const downtimeCostK = rto * hourlyCostK + rpo * 12;
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="16" y1="54" x2="304" y2="54" stroke="currentColor" stroke-opacity="0.3"/>
            <rect x="${(mid - rpoW).toFixed(1)}" y="34" width="${rpoW.toFixed(1)}" height="20" rx="3" fill="${AMBER}"/>
            <rect x="${mid}" y="34" width="${rtoW.toFixed(1)}" height="20" rx="3" fill="${RED}"/>
            <line x1="${mid}" y1="16" x2="${mid}" y2="74" stroke="${NAVY}" stroke-width="2.2"/>
            <text x="${mid}" y="12" text-anchor="middle" font-size="8.5" fill="${NAVY}" font-weight="700">⚡ Incident T₀</text>
            <text x="${(mid - rpoW / 2).toFixed(1)}" y="72" text-anchor="middle" font-size="8.5" fill="${AMBER}" font-weight="700">← RPO (${rpo}h)</text>
            <text x="${(mid + rtoW / 2).toFixed(1)}" y="72" text-anchor="middle" font-size="8.5" fill="${RED}" font-weight="700">RTO (${rto}h) →</text>
            <text x="160" y="96" text-anchor="middle" font-size="8.5" fill="currentColor" opacity="0.8">Est. Outage + Data-Loss Impact (@$35K/hr): $${Math.round(downtimeCostK).toLocaleString()}K</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (rpo + rto <= 8 ? 'is-ok' : 'is-bad');
          banner.innerHTML = `<strong>Total Disruption Window:</strong> ${(rpo + rto).toFixed(1)} hrs (${rpo}h data loss + ${rto}h outage) &nbsp;|&nbsp; <strong>Est. Impact:</strong> $${Math.round(downtimeCostK).toLocaleString()}K`;
        };
        [rpoEl, rtoEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 10. FAIR Risk Economics, Control ROSI & AI Governance (Ch. 4, 27, 28, 29, 30) */
    {
      id: 'viz-fair',
      group: 'gov',
      chapters: ['ch04', 'ch27', 'ch28', 'ch29', 'ch30'],
      badge: 'Ch. 4, 27–30',
      href: 'chapters/ch27.html',
      title: 'FAIR Annualized Loss Exposure (ALE) & Control ROSI',
      subtitle: 'Compare baseline vs. mitigated annualized loss exposure to justify NIST AI RMF & governance investments.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}ale0`, 'Baseline ALE (Before Control)', 200, 5000, 100, 1800, '$1,800K') +
          sliderHtml(`${pfx}eff`, 'Control Risk Reduction (%)', 10, 95, 5, 75, '75%') +
          sliderHtml(`${pfx}cost`, 'Annual Control Investment', 50, 800, 25, 225, '$225K / yr') +
          `<svg id="${pfx}svg" viewBox="0 0 320 108" class="viz-svg" aria-label="FAIR ALE before and after control chart"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const aEl = document.getElementById(`${pfx}ale0`), eEl = document.getElementById(`${pfx}eff`), cEl = document.getElementById(`${pfx}cost`);
        const update = () => {
          const ale0 = Number(aEl.value), eff = Number(eEl.value) / 100, cost = Number(cEl.value);
          document.getElementById(`${pfx}ale0-val`).textContent = `$${ale0.toLocaleString()}K`;
          document.getElementById(`${pfx}eff-val`).textContent = `${Math.round(eff * 100)}% reduction`;
          document.getElementById(`${pfx}cost-val`).textContent = `$${cost.toLocaleString()}K / yr`;
          const avoided = ale0 * eff;
          const ale1 = ale0 - avoided;
          const netBenefit = avoided - cost;
          const rosi = (netBenefit / cost) * 100;
          const mx = Math.max(ale0, cost, 1000);
          const toW = (v) => (v / mx) * 210;
          document.getElementById(`${pfx}svg`).innerHTML = `
            <text x="10" y="22" font-size="8.5" fill="currentColor" font-weight="700">Baseline ALE</text>
            <rect x="92" y="11" width="${toW(ale0).toFixed(1)}" height="15" rx="3" fill="${RED}"/>
            <text x="10" y="52" font-size="8.5" fill="currentColor" font-weight="700">Residual + Cost</text>
            <rect x="92" y="41" width="${toW(ale1).toFixed(1)}" height="15" rx="3" fill="${AMBER}"/>
            <rect x="${(92 + toW(ale1)).toFixed(1)}" y="41" width="${toW(cost).toFixed(1)}" height="15" rx="3" fill="${NAVY}"/>
            <text x="10" y="82" font-size="8.5" fill="${netBenefit >= 0 ? GREEN : RED}" font-weight="700">Net Savings</text>
            <rect x="92" y="71" width="${Math.max(4, toW(Math.max(0, netBenefit))).toFixed(1)}" height="15" rx="3" fill="${netBenefit >= 0 ? GREEN : RED}"/>
            <text x="92" y="102" font-size="8" fill="currentColor" opacity="0.8">Residual ALE: $${Math.round(ale1).toLocaleString()}K · Avoided Loss: $${Math.round(avoided).toLocaleString()}K</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (rosi >= 50 ? 'is-ok' : 'is-bad');
          banner.innerHTML = `<strong>Control ROSI:</strong> ${rosi >= 0 ? '+' : ''}${rosi.toFixed(0)}% &nbsp;|&nbsp; <strong>Net Annual Benefit:</strong> ${netBenefit >= 0 ? '+' : '−'}$${Math.abs(Math.round(netBenefit)).toLocaleString()}K/yr`;
        };
        [aEl, eEl, cEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },
  ];

  // 1. Mount Full Visualizer Studio on visualizers.html
  const studio = document.getElementById('viz-studio');
  if (studio) {
    const grid = document.getElementById('viz-studio-grid');
    const renderStudio = (filter) => {
      grid.innerHTML = '';
      LABS.filter((lab) => filter === 'all' || lab.group === filter).forEach((lab) => {
        const card = document.createElement('section');
        card.className = 'calc-card';
        card.innerHTML = `
          <div class="viz-card-head">
            <span class="resource-pack-badge">${esc(lab.badge)}</span>
            <a class="viz-chapter-link" href="./${lab.href}#chapter-visualizer">Open Chapter →</a>
          </div>
          <h2>${esc(lab.title)}</h2>
          <p class="viz-card-sub">${esc(lab.subtitle)}</p>
          <div class="viz-body"></div>`;
        grid.appendChild(card);
        lab.mount(card.querySelector('.viz-body'), `st_${lab.id}_`);
      });
    };
    studio.querySelectorAll('[data-viz-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        studio.querySelectorAll('[data-viz-filter]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        renderStudio(btn.getAttribute('data-viz-filter') || 'all');
      });
    });
    renderStudio('all');
  }

  // 2. Mount Matching Chapter Visualizer inside ch01.html .. ch30.html
  document.querySelectorAll('[data-chapter-viz]').forEach((host) => {
    const slug = host.getAttribute('data-chapter-viz');
    const lab = LABS.find((l) => l.chapters.includes(slug));
    if (!lab) return;
    const body = host.querySelector('.chapter-viz-body');
    const titleEl = host.querySelector('.chapter-viz-title');
    const subEl = host.querySelector('.chapter-viz-sub');
    if (titleEl) titleEl.textContent = lab.title;
    if (subEl) subEl.textContent = lab.subtitle;
    if (body) lab.mount(body, `ch_${slug}_`);
    const toggleBtn = host.querySelector('[data-viz-toggle]');
    if (toggleBtn && body) {
      toggleBtn.addEventListener('click', () => {
        const collapsed = host.classList.toggle('is-collapsed');
        toggleBtn.textContent = collapsed ? 'Show' : 'Hide';
        toggleBtn.setAttribute('aria-expanded', String(!collapsed));
      });
    }
  });
})();
