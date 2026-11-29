# Cancel Flow — Experiment-Driven Subscription Retention

**A Flagsmith-powered cancellation experiment that evaluates retention offers against customer complaint guardrails.**

![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white) ![Fastify](https://img.shields.io/badge/Fastify-4.x-000000?logo=fastify&logoColor=white) ![Flagsmith](https://img.shields.io/badge/Flagsmith-Experimentation-6B4EFF) ![Vitest](https://img.shields.io/badge/Vitest-3.x-6E9F18?logo=vitest&logoColor=white)

> **Simulation disclosure:** All users and outcomes in this demonstration are synthetic. These results are not real customer data or evidence of actual customer behaviour.

## The problem

Subscription businesses want to reduce avoidable cancellations. Pause and discount offers may retain some subscribers, but a retention increase alone does not show whether the experience frustrated other users. A responsible decision weighs retention alongside customer complaints.

## The solution

The existing Flagsmith `cancel_flow` multivariate flag selects one of three cancellation experiences. Cancellation stays directly available and equally styled in every variation.

| Variation | Experience |
|---|---|
| Control | One-click cancellation, with an optional keep-subscription action |
| Pause | An inline one-month pause offer, with cancellation beside it |
| Discount | An inline 30% discount for three months, with cancellation beside it |

During an active experiment, the Fastify application uses Flagsmith's assignment for the identity and records experiment conversions only for enrolled identities. After the experiment ends, the enabled flag's selected environment default is served as a normal flag value; those users are not experiment-enrolled and do not emit experiment conversion events.

## Architecture

```mermaid
flowchart LR
  U[User / browser] -->|GET /account/cancel?uid=| A[Fastify app]
  A -->|getExperimentFlag: cancel_flow + uid| SDK[Flagsmith Node SDK]
  SDK <--> |identity evaluation| FS[Local Flagsmith API]
  SDK -->|arm + enrollment| A
  A -->|render control, pause, or discount| U
  U -->|POST selected action| A
  A -->|enrolled experiment events only| EP[SDK event buffer]
  EP -->|flush / close| WH[Flagsmith events API and warehouse]

  SIM[Seeded synthetic simulator] -->|JSON API requests| A
  SIM -->|simulated=true rows| CSV[Per-run CSV]
  CSV --> ANA[CSV analyzer]
  ANA --> OUT[Descriptive rates and JSON summary]
```

The analyzer reads completed CSV runs and their reservation markers. It does not fetch Flagsmith statistical results; win probability and sample-ratio checks must be reviewed in the Flagsmith experiment page.

## Experiment design

- **Primary metric:** `subscription_retained` — increase. It is the single Flagsmith primary metric.
- **Guardrail:** `complaint_submitted` — should not increase; independently calculated from enrolled per-user CSV outcomes. It is not presented as a second Flagsmith metric.
- **Guardrail threshold:** a treatment complaint rate may be no more than **2 percentage points above control**.

Pre-registered decision rule:

1. Exclude treatments that exceed the complaint threshold.
2. Among eligible treatments, consider the highest `subscription_retained` rate.
3. Call a statistical winner only when Flagsmith reports at least **95% win probability** for the primary metric.
4. If no treatment passes the complaint guardrail, do not recommend shipping a treatment. Otherwise, without the 95% evidence, report no statistically confirmed winner.

## Simulation methodology

The completed pilot used 40 identities. The completed main simulation used 6,100 identities. A seeded persona model selects each identity's simulated reason for leaving before the application asks Flagsmith for that identity's arm. Behaviour is then sampled using the persona and the returned arm; the simulator never assigns arms itself.

Persona distribution and modeled retention probability:

| Persona | Share | Control | Pause | Discount |
|---|---:|---:|---:|---:|
| Price-sensitive | 35% | 3% | 15% | 45% |
| Not using the service | 30% | 3% | 45% | 12% |
| Switching to a competitor | 20% | 1% | 5% | 12% |
| Accidental cancellation | 15% | 50% | 60% | 60% |

Complaint probabilities are modeled conditional on cancellation, using the assumptions in [`config/personas.ts`](config/personas.ts). The simulator writes one `simulated=true` row per completed identity. The analyzer excludes non-enrolled identities from arm rates and computes the complaint guardrail independently from those CSV rows.

## Results

The figures below combine the completed 40-user pilot and 6,100-user main-run CSVs. Flagsmith dashboard values are from the project owner's local dashboard report; the dashboard was not queried as part of this documentation change. The per-run CSV analysis artifacts are [`pilot analysis`](results/pilot_20261127_012.analysis.json) and [`main-run analysis`](results/run_564d7534-6650-4d55-96d5-b51cadb33031.analysis.json).

### Flagsmith primary metric (dashboard report)

| Variation | Dashboard exposures | Retention | Lift vs control | Win probability |
|---|---:|---:|---:|---:|
| Control | 2,100 | 9.0% | Baseline | — |
| Discount | 2,053 | 30.4% | +236.5% | >99% |
| Pause | 1,988 | 29.9% | +230.2% | >99% |

Discount had the highest reported primary-metric retention. The dashboard's reported win probabilities are for Flagsmith's primary metric and do not include the independently calculated complaint guardrail.

### Independent complaint guardrail (combined completed CSV rows)

| Variation | Complaints / enrolled CSV rows | Complaint rate | Difference vs control |
|---|---:|---:|---:|
| Control | 40 / 2,100 | 1.90% | Baseline |
| Pause | 61 / 1,987 | 3.07% | +1.17 percentage points |
| Discount | 115 / 2,053 | 5.60% | +3.70 percentage points |

The pause difference is +1.1652 pp before rounding; the table rounds to two decimal places. Pause meets the registered +2 pp guardrail. Discount does not.

| Variation | Retention | Complaint guardrail | Combined decision |
|---|---:|---|---|
| Control | 9.0% | Baseline | Reference |
| Discount | 30.4% | Fails (+3.70 pp) | Reject under the guardrail |
| Pause | 29.9% | Passes (+1.17 pp) | Selected as the guardrail-compliant option |

Flagsmith reported discount as the strongest variation for the primary metric. Pause had nearly equivalent reported retention and met the complaint threshold, so the pre-registered combined rule selected pause. **This does not mean Flagsmith statistically confirmed pause as the overall winner, and the complaint comparison is not a statistical significance test.** No real-world retention improvement is claimed.

## Data discrepancy

The dashboard report shows **6,141** enrolled identities; the completed CSV rows account for **6,140**. Their arm totals are:

| Variation | Dashboard exposures | Completed CSV rows |
|---|---:|---:|
| Control | 2,100 | 2,100 |
| Discount | 2,053 | 2,053 |
| Pause | 1,988 | 1,987 |

The additional pause exposure may relate to an earlier timed-out pilot request, but this has not been confirmed. No outcome is assigned to that exposure or added to the CSV complaint denominator.

## Post-experiment rollout

The project owner reports that the experiment has ended, with `pause` selected as the environment default and the normal flag rollout set to 100% pause / 0% discount. The application handles active experiment enrollment and normal flag evaluation separately: active non-enrollees receive control; an enabled non-experiment flag serves its configured value without treating the identity as experiment-enrolled. Experiment conversion events are suppressed in normal rollout mode.

The local application UI was verified to render the pause default. This is a local demo state, not a production deployment or billing integration.

## Technology

- Node.js 20+, TypeScript, Fastify
- `@flagsmith/nodejs` 9.5.0 (locked; package range is `^9.1.0`)
- Vitest
- Docker Compose for local Flagsmith
- Seeded persona simulator and CSV analysis script
- Plain server-rendered HTML and CSS; no frontend framework or extra UI dependency

## Local setup (Windows CMD)

Prerequisites: Git, Node.js 20 or later with npm, Docker Desktop, and the existing local Flagsmith setup.

```bat
git clone YOUR_REPOSITORY_URL
cd /d cancel-flow-experiment
npm install
docker compose up -d
if not exist .env copy .env.example .env
notepad .env
```

In `.env`, set `FLAGSMITH_SERVER_KEY` to the **server-side environment key** for the existing local Flagsmith environment. The example already contains the local API URLs:

```text
FLAGSMITH_SDK_API_URL=http://localhost:8000/api/v1/
FLAGSMITH_EVENTS_URL=http://localhost:8000/api/
PORT=3000
```

Get the server-side environment key from that environment's settings in the local Flagsmith dashboard. Never use the organisation master key here. `.env` is ignored by Git; do not paste its contents into issues, commits, or screenshots. The `if not exist` command preserves an existing `.env` file.

Start the application from the repository directory:

```bat
npm run dev
```

Open the account overview at `http://localhost:3000/account?uid=demo_user_1`, then choose **Manage subscription**, or open the cancellation page directly at `http://localhost:3000/account/cancel?uid=demo_user_1`. Use a new UID to evaluate the current Flagsmith value. The account and plan details are fictional; actions only record simulated choices.

The app caches each identity's flow in process memory. A repeated UID keeps its first assignment until the app restarts; use a fresh UID to preview a new evaluation. Stop the app with Ctrl+C to close the SDK cleanly.

## Tests and tools

Run type checking and all tests:

```bat
npm run typecheck
npm test
```

Available scripts are defined in [`package.json`](package.json). The simulator command below demonstrates the supported options; use it only when an experiment is actively running and you intend to add synthetic traffic. It generates a unique run ID when omitted, and a run ID can never be reused:

```bat
npm run simulate -- --users 6100 --seed 42 --timeout-ms 50000 --base-url http://localhost:3000
```

The local analyzer requires a completed run CSV and its reservation marker. For example, to create a new analysis output for the existing main-run CSV, choose a JSON path that does not already exist:

```bat
npm run analyze -- --csv results/run_564d7534-6650-4d55-96d5-b51cadb33031.csv --json-out results/main-run-review.json
```

It reports descriptive arm rates and guardrail differences. CSV data cannot supply Flagsmith's Bayesian win probability, so the analyzer never invents it or confirms a winner.

## Project structure

```text
config/personas.ts                 Persona shares and modeled probabilities
docs/cancel-flow-experiment-brief.md  Project plan and source of truth
docs/experiment-design.md          Hypothesis, metrics, and decision rule
docs/flagsmith-local-setup-windows.md  Local Flagsmith setup guide
results/                           Run reservations and analysis artifacts
scripts/simulate.ts                Seeded HTTP simulator
scripts/analyze-results.ts         Validating CSV analyzer
src/cancel-page.ts                 Server-rendered account and cancellation UI
src/config.ts                      Environment validation
src/experiment.ts                  Arms, actions, and shared copy
src/flagsmith.ts                   Flagsmith client and assignment logic
src/model.ts                       Seeded persona/outcome model
src/server.ts                      Fastify routes and in-memory flow state
src/index.ts                       Application startup and shutdown
tests/                             Vitest unit and route tests
docker-compose.yml                 Existing local Flagsmith Docker setup
```

## Limitations and future work

- All identities and outcomes are synthetic; no real customer data is used.
- There is no payment provider or real subscription state integration.
- Complaint results are descriptive CSV rates, not a statistical guardrail test.
- Per-identity flow state and event deduplication are in memory and reset on restart.
- The dashboard/CSV exposure discrepancy remains unresolved.
- This project is a hackathon demonstration, not production-ready billing software.
- Future work could add persistent state, a billing-provider integration, automated guardrail reporting, and statistical uncertainty analysis for complaints.

## Suggested demo

1. Open the local account and cancellation UI; point out that cancel remains available in each variation.
2. Explain how the existing `cancel_flow` flag selects control, pause, or discount.
3. Show the experiment configuration and primary metric in Flagsmith.
4. Review the reported primary-metric results and the separate CSV complaint calculations.
5. Explain why the discount was rejected under the complaint guardrail, despite stronger retention.
6. Show the post-experiment pause default in the local application UI.
