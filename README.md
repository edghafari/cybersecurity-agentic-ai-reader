# Principles of Cybersecurity in the Age of Agentic AI

**Interactive Graduate Textbook Reader — Revised Edition (January 2027 · Offline PWA Ready)**  
*Dr. Edward H. Ghafari · GWU EMSE 6540: Management of Information and Systems Security*

A state-of-the-art, zero-dependency graduate cybersecurity textbook reader featuring **30 chapters across 7 parts**, **120 graded self-check MCQs**, **30 collapsible worked quantitative solutions**, **12 runnable Python/Google Colab security labs** (including an optional live Gemini Interactions API gateway lab with deterministic offline fallback), **6 in-browser interactive engineering tools** (Attack/Defense Simulator, Architecture & Compliance Auditor, Quantitative Risk Calculators, Timed SY0-801 Mock Exam, 134-Card Spaced-Repetition Flashcard Studio, and 8-Breach Incident Post-Mortem Casebook), a **Production Policy-as-Code & SIEM Starter Kit**, **30 embedded chapter videos** ([playlist](https://www.youtube.com/playlist?list=PLCn46866c32s)), **83 zoomable figures**, **GWID-Parameterized Homework Pack (HW1–HW8)**, **3 capstone IR tabletops**, **Semester Capstone Architecture Dossier**, **NIST NICE Career & CISO Portfolio Guide**, and an updated **2027 Full Book PDF** with clickable YouTube and 12-Lab Colab links.

## Live Site

- **GitHub Pages (Installable Offline PWA):** https://edghafari.github.io/cybersecurity-agentic-ai-reader/

## What's Included

- **30 Chapters + Appendices A–D + References (Verified through Dec 2026 / Jan 2027):** Covers **NIST CAISI / NCCoE Agent Identity**, **MITRE ATLAS v2026.08–09** (`AML.T0116`, `AML.T0098`, `AML.T0095`, `AML.M0037`, `AML.CS0042` SesameOp, `AML.CS0069` GTG-1002), **OWASP Top 10 for Agentic Applications (`ASI01–ASI10`)**, **MCP & A2A security**, **NIST FIPS 203–205 PQC**, **COSAiS SP 800-53 AI overlays**, 5-framework crosswalk (`Appendix A`), and live-filtered **119-term Glossary** (`Appendix D`).
- **8 In-Browser Interactive Engineering & Study Tools:**
  - **Attack & Defense Simulator (`simulator.html`):** Toggle deterministic controls (`Biba`, `SHA-256 Pinning`, `RFC 8693`, `Memory Write-Gate`, `External PDP/PEP`) against 5 live Agentic AI threat flows.
  - **Architecture & Compliance Auditor (`architect.html`):** Select a regulated vertical (Healthcare, FinTech, Defense, SaaS), configure agent modules & deterministic controls, inspect live OWASP ASI / MITRE ATLAS / NIST CSF 2.0 gaps, and export Capstone Specs (Markdown/JSON).
  - **Defensive Verification Sandbox (`ctf.html`):** 6 hands-on defensive audit missions covering RAG provenance, MCP SHA-256 drift, RFC 8693 scope intersection, SesameOp `CV < 0.15` beacons, hash-chain forensics, and OPA/Rego policy fixes.
  - **OWASP ASI × MITRE ATLAS Coverage Matrix (`matrix.html`):** Clickable, filterable knowledge graph mapping `ASI01–ASI10`, MITRE ATLAS v2026.08–09, and PQC directly to chapters, labs, tools, and policy templates.
  - **Quantitative Security & FAIR Risk Lab (`calculators.html`):** Interactive sliders & SVG curves for Time-Based Security (`P > D + R`), Compound Fleet Risk (`1 − (1 − p)^n`), SOC Bayes Precision, PQC handshake overhead, and FAIR ROSI.
  - **Timed SY0-801 & Agentic AI Mock Exam (`exam.html`):** Randomized timed drills (15–55 questions + 5 scenario PBQs) with domain-by-domain scorecards and scaled 900-point readiness.
  - **Spaced-Repetition Flashcard Studio (`flashcards.html`):** 134 interactive cards auto-built from Appendix D's 119 glossary terms + 15 high-yield formula/framework cards with keyboard shortcuts and `localStorage` mastery tracking.
  - **Incident Post-Mortem Casebook (`cases.html`):** 8 structured real-world breach analyses spanning classic supply-chain/resilience incidents (SolarWinds, Log4Shell, Change Healthcare, CrowdStrike) and 2026–2027 Agentic AI disclosures (Hugging Face eval-agent, SesameOp `AML.CS0042`, GTG-1002 `AML.CS0069`, MCP tool poisoning).
  - **Printable Course Mastery Certificate:** Built into the homepage Mastery Dashboard (`index.html#mastery-dashboard`) with verified local progress across MCQs, chapters, flashcards, and defense missions.
- **Automated CI Quality & Notebook Verification Gate (`.github/workflows/ci-quality.yml`):** Automatically validates `book.json`, 120 MCQs, 134 flashcards, zero broken links/assets, privacy guardrails, and executes all 12 Jupyter labs on every push.
- **12 Verified Python / Google Colab Security Labs (`notebooks/`):** Zero-API-key notebooks spanning Parts II–VII, **Lab 11** (*Capstone Enterprise Agent Hardening Workshop* with 10-case automated verification harness), and **Lab 12** (*Optional Live-LLM External PEP Gateway* using the official `google-genai` Interactions API with automatic offline deterministic fallback). Bundled in `Cybersecurity_Agentic_AI_Labs.zip`.
- **Production Policy-as-Code & Detection-Engineering Starter Kit (`templates/`):** OPA/Rego Agent Gateway (`AML.M0037`), SIEM/Sigma rules (Scope Drift & SesameOp C2), CycloneDX 1.6 AIBOM, and GitHub Actions AI security gate. Bundled in `Cybersecurity_Agentic_AI_Templates.zip`.
- **Printable Study Pack PDFs (`src/assets/`):**
  - Updated Full Book PDF (`Principles_of_Cybersecurity_Agentic_AI_2026.pdf`) with clickable YouTube & 12-Lab Colab Index + **Custom PDF Builder** (`pdf-builder.html`)
  - 2-Page Formula & Standards Cheat Sheet (`Cybersecurity_Agentic_AI_Cheat_Sheet.pdf`)
  - 1-Page Landscape Course Schedule Matrix (`EMSE6540_Course_Schedule_Spring_2027.pdf`)
  - GWID-Parameterized Homework Pack HW1–HW8 (`EMSE6540_Homework_Pack_HW1_to_HW8_Spring_2027.pdf`)
  - Real-World Incident Post-Mortem Casebook (`EMSE6540_Incident_Post_Mortem_Casebook.pdf`)
  - 3 Capstone Incident-Response Tabletop Exercises (`Cybersecurity_Agentic_AI_Tabletop_Exercises.pdf`)
  - Semester Capstone Architecture Dossier (`EMSE6540_Capstone_Architecture_Dossier.pdf`)
  - NIST NICE Career & CISO Portfolio Guide (`EMSE6540_Career_and_CISO_Portfolio_Guide.pdf`)

## Local Build & Preview

```bash
npm run build
npm run serve
```
