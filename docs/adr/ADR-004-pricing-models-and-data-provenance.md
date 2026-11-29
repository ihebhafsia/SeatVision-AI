# ADR 004: Ticket Pricing Models, Category Baselines, and Provenance

## Status
Accepted

## Context
Real Madrid does not offer an open public API for real-time ticket sales. Scraping the official Secutix portal violates platform terms and is blocked by anti-bot defenses. Resale market data is volatile and speculative.

## Decision
We implement a multi-tier official match pricing model:
1. Categorization of fixtures into four tiers (AAA, AA, A, B) based on competition and opponent.
2. Ingestion of official published category price ranges (Categorías 1, 2, 3, 4, Tribuna, VIP) via authorized administrative observation.
3. Every ticket offer entity stores mandatory provenance: `source_id`, `observation_timestamp`, `channel`, `confidence` (`verified`, `estimated`, `demo`), and buyer fees.
4. Fallback to historical observed ranges with explicit disclaimers when live prices are unavailable.

## Consequences
- **Positive:** Zero legal liability, no ToS violations, transparent fee breakdown, and reliable user expectations.
- **Trade-off:** No instantaneous second-by-second seat inventory counter.
