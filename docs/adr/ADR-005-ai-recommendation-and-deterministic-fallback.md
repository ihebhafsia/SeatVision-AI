# ADR 005: AI Seat Recommendation via MCDA and Grounded LLM Explainer

## Status
Accepted

## Context
Users want natural-language seat recommendations (e.g. "Find me two seats under €120 with great views of attacking play"). Generative LLMs hallucinate non-existent seats or invent prices when tasked with unconstrained optimization.

## Decision
We establish a two-stage recommendation architecture:
1. **Stage 1 (Deterministic MCDA):** Multi-Criteria Decision Analysis (TOPSIS / weighted sum utility function) evaluates hard budget constraints, accessibility needs, and calculates a normalized score. This engine is authoritative and deterministic.
2. **Stage 2 (Local LLM Explainer):** A local Ollama instance (or deterministic string template fallback) receives the structured results and generates natural-language justification. The system prompt strictly prohibits generating or modifying seat IDs, prices, or visibility scores.

## Consequences
- **Positive:** 100% immune to hallucinated prices, sub-50ms execution, zero API costs, and works completely offline.
- **Trade-off:** Conversational responses are restricted to explaining calculated data rather than improvising.
