# Principles of Cybersecurity in the Age of Agentic AI

**Interactive Graduate Textbook Reader — Revised Edition (January 2027 · Offline PWA Ready)**  
*Dr. Edward H. Ghafari · GWU EMSE 6540: Management of Information and Systems Security*

A state-of-the-art, zero-dependency graduate cybersecurity textbook reader featuring **30 chapters across 7 parts**, **120 graded self-check MCQs**, **30 collapsible worked quantitative solutions**, **11 runnable Python/Google Colab security labs**, **3 in-browser interactive engineering tools** (Attack/Defense Simulator, Quantitative Risk Calculators, Timed SY0-801 Mock Exam), a **Production Policy-as-Code & SIEM Starter Kit**, **30 embedded chapter videos** ([playlist](https://www.youtube.com/playlist?list=PLCn46866c32s)), **83 zoomable figures**, **3 capstone IR tabletops**, **Semester Capstone Architecture Dossier**, and an updated **2027 Full Book PDF** with clickable YouTube and Colab links.

## Live Site

- **GitHub Pages (Installable Offline PWA):** https://edghafari.github.io/cybersecurity-agentic-ai-reader/

## What's Included

- **30 Chapters + Appendices A–D + References (Verified through Dec 2026 / Jan 2027):** Covers **NIST CAISI / NCCoE Agent Identity**, **MITRE ATLAS v2026.08–09** (`AML.T0116`, `AML.T0098`, `AML.T0095`, `AML.M0037`, `AML.CS0042` SesameOp, `AML.CS0069` GTG-1002), **OWASP Top 10 for Agentic Applications (`ASI01–ASI10`)**, **MCP & A2A security**, **NIST FIPS 203–205 PQC**, **COSAiS SP 800-53 AI overlays**, 5-framework crosswalk (`Appendix A`), and live-filtered **119-term Glossary** (`Appendix D`).
- **3 In-Browser Interactive Engineering Tools:**
  - **Attack & Defense Simulator (`simulator.html`):** Toggle deterministic controls (`Biba`, `SHA-256 Pinning`, `RFC 8693`, `Memory Write-Gate`, `External PDP/PEP`) against 5 live Agentic AI threat flows.
  - **Quantitative Security & FAIR Risk Lab (`calculators.html`):** Interactive sliders & SVG curves for Time-Based Security (`P > D + R`), Compound Fleet Risk (`1 − (1 − p)^n`), SOC Bayes Precision, PQC handshake overhead, and FAIR ROSI.
  - **Timed SY0-801 & Agentic AI Mock Exam (`exam.html`):** Randomized timed drills (15–55 questions + 5 scenario PBQs) with domain-by-domain scorecards and scaled 900-point readiness.
- **11 Verified Python / Google Colab Security Labs (`notebooks/`):** Zero-API-key notebooks spanning Parts II–VII plus **Lab 11** (*Capstone Enterprise Agent Hardening Workshop* with 10-case automated verification harness). Bundled in `Cybersecurity_Agentic_AI_Labs.zip`.
- **Production Policy-as-Code & Detection-Engineering Starter Kit (`templates/`):** OPA/Rego Agent Gateway (`AML.M0037`), SIEM/Sigma rules (Scope Drift & SesameOp C2), CycloneDX 1.6 AIBOM, and GitHub Actions AI security gate. Bundled in `Cybersecurity_Agentic_AI_Templates.zip`.
- **Printable Study Pack PDFs (`src/assets/`):**
  - Updated Full Book PDF (`Principles_of_Cybersecurity_Agentic_AI_2026.pdf`) with clickable YouTube & 11-Lab Colab Index + **Custom PDF Builder** (`pdf-builder.html`)
  - 2-Page Formula & Standards Cheat Sheet (`Cybersecurity_Agentic_AI_Cheat_Sheet.pdf`)
  - 1-Page Landscape Course Schedule Matrix (`EMSE6540_Course_Schedule_Spring_2027.pdf`)
  - 3 Capstone Incident-Response Tabletop Exercises (`Cybersecurity_Agentic_AI_Tabletop_Exercises.pdf`)
  - Semester Capstone Architecture Dossier (`EMSE6540_Capstone_Architecture_Dossier.pdf`)

## Local Build & Preview

```bash
npm run build
npm run serve
```
