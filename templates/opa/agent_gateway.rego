package emse6540.agent.gateway

import rego.v1

# =============================================================================
# External Zero Trust Policy Decision Point (PDP) for AI Agents
# Implements NIST SP 800-207, NIST CAISI Agent Identity, and MITRE ATLAS AML.M0037
# Evaluated deterministically OUTSIDE the LLM reasoning loop.
# =============================================================================

default allow := false

# Approved internal egress hosts (deny-by-default egress)
allowed_hosts := {
    "api.internal.corp",
    "docs.internal.corp",
    "ticketing.internal.corp",
}

# Session blast-radius caps
max_session_spend_usd := 50.0
max_writes_per_session := 5

# Effective scope = Human Scopes ∩ Agent Capability Ceiling ∩ Task Intent Scopes
effective_scopes := (
    {s | some s in input.human.scopes}
    & {s | some s in input.agent.capability_ceiling}
    & {s | some s in input.task.intent_scopes}
)

# Check 1: Tool manifest SHA-256 matches pinned registry (OWASP ASI04)
manifest_pinned if {
    expected := data.pinned_mcp_manifests[input.tool.id]
    expected == input.tool.manifest_sha256
}

# Check 2: Requested scope is within 3-way Least Agency intersection (OWASP ASI03)
scope_authorized if {
    input.tool.required_scope in effective_scopes
}

# Check 3: Destination host is on Zero Trust allowlist
egress_allowed if {
    input.request.target_host in allowed_hosts
}

# Check 4: Spend & write-rate blast-radius limits
within_budget if {
    (input.session.spend_usd + input.request.estimated_cost_usd) <= max_session_spend_usd
}

within_rate_limit if {
    input.request.action_type != "write"
}

within_rate_limit if {
    input.request.action_type == "write"
    input.session.write_count < max_writes_per_session
}

# Check 5: Destructive actions require verified out-of-band human approval (HITL)
hitl_satisfied if {
    input.request.action_type != "delete"
}

hitl_satisfied if {
    input.request.action_type == "delete"
    input.request.human_approval.verified == true
    input.request.human_approval.target_hash == input.request.target_hash
}

# Final deterministic ALLOW decision
allow if {
    manifest_pinned
    scope_authorized
    egress_allowed
    within_budget
    within_rate_limit
    hitl_satisfied
}

# Structured denial reasons for tamper-evident audit logging
deny_reasons contains "MCP_MANIFEST_DRIFT_OR_UNPINNED" if { not manifest_pinned }
deny_reasons contains "SCOPE_NOT_IN_LEAST_AGENCY_INTERSECTION" if { not scope_authorized }
deny_reasons contains "EGRESS_HOST_NOT_ALLOWLISTED" if { not egress_allowed }
deny_reasons contains "SESSION_SPEND_CAP_EXCEEDED" if { not within_budget }
deny_reasons contains "SESSION_WRITE_RATE_EXCEEDED" if { not within_rate_limit }
deny_reasons contains "DESTRUCTIVE_ACTION_MISSING_HITL" if { not hitl_satisfied }
