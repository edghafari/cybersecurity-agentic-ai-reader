# Production Policy-as-Code & Detection-Engineering Starter Kit

**Course:** GWU EMSE 6540 — Management of Information and Systems Security  
**Textbook:** *Principles of Cybersecurity in the Age of Agentic AI* (Dr. Edward H. Ghafari, Revised Edition, January 2027)

Use these production-ready starter templates in labs, capstone architecture projects, or enterprise CI/CD pipelines:

| Artifact | Path | Mapped Standards | Purpose |
|---|---|---|---|
| **OPA / Rego Agent Gateway** | `opa/agent_gateway.rego` | NIST SP 800-207, NIST CAISI, `AML.M0037` | External deterministic PDP enforcing MCP SHA-256 pinning, RFC 8693 scope intersection, egress allowlists, spend/rate caps, and destructive HITL approval. |
| **SIEM / Sigma Detection Rules** | `detection/agent_telemetry_rules.yml` | MITRE ATLAS `AML.CS0042`, `AML.M0037`, NIST CSF `DE.AE` | Detects novel agent tool-call scope drift (`z > 3.0`) and SesameOp-style low-jitter AI-API C2 beaconing (`CV < 0.15`). |
| **CycloneDX 1.6 AIBOM** | `supply_chain/aibom_cyclonedx.json` | NIST SP 800-218A (SSDF), OWASP `ASI04` | Cryptographically pins model weights (`safetensors`), system prompts, and MCP tool manifests. |
| **GitHub Actions AI Security Gate** | `ci/ai_security_gate.yml` | NIST SSDF, OWASP `LLM03` / `ASI04` | CI pipeline gate blocking `.pkl`/`.ckpt` serialization, validating AIBOM SHA-256 entries, and catching hardcoded credentials. |
