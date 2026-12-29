# MODEVA — Fashion & Everyday

![MODEVA logo](designs/brand/logo-selected.png)

[English](README.md) · [Tiếng Việt](README.vi.md) · [Documentation hub](docs/14-github-portfolio/README.md) · [Live website](https://modeva-demo.onrender.com)

Fashion, styling inspiration and a connected shopping experience with MODEVA.

![MODEVA — desktop homepage](docs/14-github-portfolio/screenshots/2026-12-29/home-desktop.jpg)

<a id="overview"></a>

## Project overview

A fashion commerce and store operations project that connects business analysis to a working Next.js/MongoDB application. Follow a requirement through a business rule, API, transaction and test. This is a self-directed project with simulated research and transaction data, not commissioned client work.

<a id="live"></a>

## Live demo

[Open MODEVA](https://modeva-demo.onrender.com) — Next.js on Render with MongoDB Atlas. The homepage presents the autumn/winter campaign, women's/men's stories, styling, four selection-based recommendations, Lookbook and four curated outfits. The full editorial collection retains all 13 designs. Featured and onesie blocks were removed from the homepage; their products remain in the full collection.

Release verification retries the isolated recovery fixture with fresh connections; see the [recovery guide](docs/13-deployment-handover/BACKUP_RECOVERY_GUIDE.md). Shopping requires sign-in and returns customers to their requested page. [Shopping navigation](docs/09-development/GATED_SHOPPING_GUIDE.md) · [Accounts](docs/09-development/CUSTOMER_AUTH_GUIDE.md) · [Registration rules](docs/09-development/AUTH_CREDENTIAL_POLICY.md).

AI-image, reference-price and trial-payment disclosures remain visible. The site is not open for real sales or payments. Seven [information and policy pages](docs/09-development/STOREFRONT_INFORMATION_GUIDE.md) cover shopping, delivery, sizing/exchanges and privacy.

<a id="business-problem"></a>

New registrations use the owner's agreed email/password rules, confirmation and
inline Vietnamese errors; existing credentials keep working. See the
[current credential contract and verification limits](docs/09-development/AUTH_CREDENTIAL_POLICY.md).

## Business problem

Manual messages and spreadsheets can separate product variants, stock promises, order work and payment records. The analysis asks how a small store can avoid contradictory commitments and explain each stock or money movement. These are [modelled problems](docs/01-project-initiation/PROBLEM_STATEMENT.md), not measured losses.

<a id="solution"></a>

## Proposed solution

One catalogue by SKU, atomic checkout, scoped operational tasks and sourced stock/payment events. Delivery, cash collection, settlement and completion remain separate decisions; missing evidence stays unknown.

<a id="ba-role"></a>

## My role as Business Analyst

Self-directed BA work: frame scope and stakeholders; model AS-IS/TO-BE; write BRD/SRS, rules, stories and acceptance criteria; trace design to tests; analyse changes and document gaps. Implementation and document drafting used AI assistance. No independent stakeholder interviews or business sign-off are represented as completed.

<a id="scope"></a>

## Project scope

Six roles; catalogue/accounts, stock/inventory, cart/quote/checkout, order work, delivery disputes, COD, cancellations, returns/refunds and ten sourced report definitions. The design has 112 API operations; implementation covers 99 business route-method pairs plus two health endpoints. Native exchange, review moderation, POS and other gaps remain [explicit](docs/13-deployment-handover/KNOWN_ISSUES.md).

<a id="approach"></a>

## Business analysis approach

Simulated elicitation → problem/objective mapping → MoSCoW and MVP → process alternatives and decision tables → canonical model/API/permission contracts → implementation and counterexample tests. [Read a worked example](docs/14-github-portfolio/CASE_STUDY.md).

<a id="sdlc"></a>

## SDLC process

Initiation → elicitation → process analysis → requirements/rules → system/UI design → review gate → incremental development → demo data → QA → change management → deployment/handover → repository presentation. [Plan](PROJECT_PLAN.md) · [progress](PROGRESS.md).

<a id="stakeholders"></a>

## Stakeholders

Customer/Guest browse and buy; Sales coordinate assigned orders; Warehouse controls physical stock; Store Manager handles conditional approvals/reports; Admin manages technical access. These are distinct roles in the [stakeholder analysis](docs/01-project-initiation/STAKEHOLDER_ANALYSIS.md) and [permission matrix](docs/04-requirements-specification/ROLE_PERMISSION_MATRIX.md).

<a id="requirements"></a>

## Key business requirements

Identify size/colour by SKU; check available stock Q−R before commitment; preserve the accepted order price/address snapshot; separate role/purpose/assignment; reconcile COD gross/fee/net; trace each report to its source and cutoff. [BRD](docs/04-requirements-specification/BRD.md) · [SRS](docs/04-requirements-specification/SRS.md).

<a id="as-is-to-be"></a>

## AS-IS & TO-BE preview

AS-IS: staff compile customer requests manually. TO-BE: customers maintain a cart and review a quote before atomic checkout. A quote is not a stock reservation. [Process analysis](docs/03-business-process-analysis/processes/PROC-003.md).

<a id="bpmn"></a>

## BPMN preview

[AS-IS editable BPMN](diagrams/bpmn/PROC-003/as-is.bpmn) · [TO-BE editable BPMN](diagrams/bpmn/PROC-003/to-be.bpmn) · [all processes](docs/03-business-process-analysis/PROCESS_REGISTER.md).

<details><summary>AS-IS / TO-BE</summary>


![AS-IS process](diagrams/bpmn/PROC-003/as-is.svg)

![TO-BE process](diagrams/bpmn/PROC-003/to-be.svg)


</details>

<a id="use-cases"></a>

## Use case diagram

[Editable UML](diagrams/uml/use-cases.puml) · [use case specifications](docs/04-requirements-specification/use-cases.json).

<details><summary>Use cases</summary>


![Use case design](diagrams/uml/use-cases.svg)


</details>

<a id="erd"></a>

## ERD preview

The ERD is a conceptual view; MongoDB uses the [canonical 24-collection model](docs/06-system-design/mongo-data-model.json), not SQL foreign keys. [Editable diagram](diagrams/erd/database-overview.mmd).

<details><summary>Data model</summary>


![Database design](diagrams/erd/database-overview.svg)


</details>

<a id="ui-ux"></a>

## UI/UX preview

Warm ivory surfaces, dark typography, fashion imagery and Vietnamese-capable Be Vietnam Pro/Lora fonts. Transparent logo variants, pointer feedback, on-model women’s recommendations and uniform product frames support mobile and desktop. Catalogue pagination offers previous/next navigation; original garment colours are preserved. [Presentation scope](docs/09-development/STOREFRONT_PRESENTATION_GUIDE.md) · [Editorial outfits](docs/09-development/EDITORIAL_CATALOGUE.md) · [Colour imagery](docs/09-development/PRODUCT_COLOR_MEDIA.md).

[Wireframes](designs/wireframes/customer-purchase/README.md) · [Prototype sources](designs/prototypes/README.md) · [Historical design reference](designs/brand/interface-selected.png).

<a id="website-screenshots"></a>

## Website screenshots

Captured from the public live website on 29 December 2026, interface source `89b1735`. The desktop homepage is shown above; mobile and Lookbook appear below. [Capture source, dimensions and hashes](docs/14-github-portfolio/screenshots/2026-12-29/capture.json). These images show presentation, not shopping acceptance; products/prices remain within the trial scope.

<details><summary>Mobile · 390px</summary>

![Mobile homepage](docs/14-github-portfolio/screenshots/2026-12-29/home-mobile.jpg)

</details>

<details open><summary>Lookbook · 1440px</summary>

![Live Lookbook section](docs/14-github-portfolio/screenshots/2026-12-29/home-lookbook.jpg)

</details>

The [historical container screenshot](docs/09-development/evidence/phase13/container-home-1440.png) remains available separately.

<a id="dashboard"></a>

## Dashboard screenshots

Actual Manager report over 300 simulated orders with source drill-down. This proves the fixture result, not commercial revenue or a completed real-world business pilot.

<details><summary>Manager report / Báo cáo</summary>


![Manager report runtime](docs/09-development/evidence/phase13/demo/report-1440.png)


</details>

<a id="features"></a>

## Key features

Atomic stock reservation and order creation; durable retry after lost responses; source-aware order/dispute/COD/refund work; explicit own saved-address selection; report definitions with incomplete coverage exposed. [Implementation guides](docs/09-development/IMPLEMENTATION_CONTRACT.md).

<a id="stack"></a>

## Technology stack

Next.js App Router, React, TypeScript, MongoDB replica set/native driver, Argon2, iron-session, Vitest, Playwright, Docker, GitHub Actions, Render and Atlas. Exact pinned versions are in [package.json](package.json) and [lockfile](pnpm-lock.yaml).

<a id="documentation"></a>

## Documentation index

Open an artifact directly; [repository map](docs/14-github-portfolio/REPOSITORY_MAP.md) explains the retained folder structure.

[BRD](docs/04-requirements-specification/BRD.md) | [SRS](docs/04-requirements-specification/SRS.md) | [BPMN](docs/03-business-process-analysis/PROCESS_REGISTER.md) | [Use Cases](docs/04-requirements-specification/use-cases.json) | [User Stories](docs/04-requirements-specification/web-core-stories.json) | [Business Rules](docs/04-requirements-specification/BUSINESS_RULES_CATALOGUE.md) | [RTM](docs/04-requirements-specification/RTM.md) | [Wireframes](designs/wireframes/customer-purchase/README.md) | [ERD](diagrams/erd/README.md) | [Test Cases](docs/13-deployment-handover/TEST_CASES.md) | [UAT](docs/13-deployment-handover/UAT_PLAN.md) | [Change Requests](docs/12-change-management/CHANGE_REQUESTS.md)


[Website demo](https://modeva-demo.onrender.com) · [Evidence guide](docs/14-github-portfolio/EVIDENCE_GUIDE.md) · [Asset credits](ASSET_CREDITS.md)

<a id="testing"></a>

## Testing summary

Interface source `89b1735`: **189 unit / 306 integration / 193 browser tests**, six container check groups; QA hard gate Passed, 141 cases Passed and nine business cases Blocked. [Exact-source CI](https://github.com/conghung1234/modeva-fashion-commerce/actions/runs/52434347420). This evidence belongs to that source, not business acceptance. [Current checks](https://github.com/conghung1234/modeva-fashion-commerce/actions) verify subsequent documentation updates separately.

<a id="installation"></a>

## Installation guide

Use the pinned Node/pnpm versions and Docker Desktop. Follow [installation](docs/13-deployment-handover/INSTALLATION_GUIDE.md) and [environment setup](docs/13-deployment-handover/ENVIRONMENT_SETUP_GUIDE.md). Run `pnpm install --frozen-lockfile`; keep secrets in ignored local files. Never seed/reset an occupied Atlas database.

<a id="demo"></a>

## Demo instructions

Open the homepage, choose Collection and register/sign in to explore products. Do not use real money. For a new, owned local environment follow the [catalogue setup](docs/10-demo-data/SHOWCASE_GUIDE.md) or [historical transaction dataset](docs/10-demo-data/TRANSACTION_DATA_SPEC.md); credentials are generated privately and never published. [Customer manual](docs/13-deployment-handover/USER_MANUAL_CUSTOMER.md).

<a id="lessons"></a>

## Lessons learned

A readable state is not proof of an economic event. Unknown money stays unknown; tests need meaningful data rather than an empty query; technical evidence must be tied to its source commit. [Lessons](docs/13-deployment-handover/LESSONS_LEARNED.md).

<a id="roadmap"></a>

## Future roadmap

Customer experience remains the owner's priority. Storefront, account, policy, QR and manual MoMo reconciliation improvements have [documented scope](docs/09-development/MOMO_CONFIRMATION_GUIDE.md). Document exports and CV/interview work remain paused. Native exchanges, load validation and offsite recovery remain open. [Next steps](NEXT_STEPS.md).

<a id="ai"></a>

## AI assistance disclosure

The owner selected the business direction and visual identity; AI assisted analysis drafts, diagrams, code and validation. Evidence comes from actual files, command results and CI, not independent business acceptance. Simulated interviews/data and AI fashion images are labelled in their sources. No business growth or employer experience is fabricated.
