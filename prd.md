This for hackathon https://www.zura.com.ng/hackathon/beta-edition

# Product Requirements Document (PRD): BandWatch AI

* **Product Summary:** Consumer Electricity Bill Auditor & Supply Accountability Assistant for Nigeria
* **Release Phase:** Phase 1 MVP (Web & Mobile Browser Experience — No App Download Required)
* **Primary Markets:** Nigerian Households & Small-to-Medium Enterprises (SMEs), initially focused on Abuja (AEDC), Ikeja (IE), and Eko (EKEDC) service areas

---

## 1. Executive Summary & Business Purpose

Millions of Nigerian electricity consumers face two recurring financial pain points:

1. **Opaque or Inflated Billing:** Roughly 4.56 million active grid customers remain unmetered (at a 64.69% national metering rate as of October 2026) and receive monthly estimated bills that frequently exceed regulated Monthly Energy Caps. Meanwhile, prepaid meter users often encounter unexplained deductions or tariff band misclassifications when purchasing tokens.
2. **Unmet Band A Supply Commitments:** Customers placed on **Band A** pay premium tariffs (around ₦209.50 to ₦225/kWh—over three times Band B rates) in exchange for a regulatory threshold of at least **20 hours of daily power supply**. When supply falls short for extended periods, consumers are entitled to service downgrades or shortfall compensation credits, yet most lack organized proof or knowledge of which regulator handles their state.

**BandWatch AI** solves this in under 60 seconds. A consumer snaps a photo of their electricity bill or prepaid receipt, immediately sees in plain language (and local audio) whether they were overcharged or under-supplied, and downloads a formal, ready-to-send complaint letter routed to the appropriate Distribution Company (DisCo) or electricity regulator.

---

## 2. Target User Personas

| Persona | Customer Type | Core Frustration | What They Need from BandWatch AI |
| --- | --- | --- | --- |
| **Tunde (Lagos)** | Band A Household / Small Office | Pays ₦209.50/kWh expecting 20+ hours of power, but gets 12–13 hours daily while still spending heavily on generator fuel. | Clear proof comparing promised hours vs. actual area supply, plus a formal petition for a Band downgrade or compensation credit. |
| **Amina (Kano / Abuja)** | Unmetered Salon Owner | Receives a ₦68,000 monthly estimated paper bill despite owning only clippers, fans, and LED lights. | An instant check against official NERC Monthly Energy Caps and a spoken explanation in Hausa or Pidgin she can trust. |
| **Chinedu (Abuja)** | Prepaid Retail Shop Owner | Buys a ₦20,000 prepaid token but receives only ₦13,500 worth of electricity units with unclear debt/service deductions. | A clear receipt breakdown showing exact unit rates, VAT, and hidden deductions so he can challenge improper charges. |

---

## 3. End-to-End User Flows

### Flow 1: Zero-Friction Entry & Instant Sample Mode

Designed so skeptical or first-time visitors experience value within 10 seconds without creating an account.

1. **Landing Screen:** User opens BandWatch AI on their phone or computer browser. The headline asks: *"Overcharged on power or getting less than 20 hours on Band A? Audit your bill in 60 seconds."*
2. **Two Clear Actions:**
* **Primary Action ("Audit My Bill"):** Opens camera or photo upload for an actual paper bill, PDF statement, or prepaid token SMS/receipt.
* **Quick Explore ("Try a Sample Case"):** Offers three 1-tap realistic examples (*Band A Outage Shortfall*, *Unmetered Overbilling*, *Prepaid Hidden Deduction*) so stakeholders, press, or cautious users can test the full journey immediately.



---

### Flow 2: Bill & Prepaid Receipt Audit (Core User Journey)

1. **Step 1 — Upload or Snap Bill:**
* User takes a photo of a monthly estimated bill or uploads a screenshot of a prepaid token receipt.


2. **Step 2 — Quick Review & Tariff Check:**
* The screen displays the automatically extracted details in an easy-to-edit card: *DisCo Name*, *Feeder / Area*, *Tariff Band (A–E)*, *Billed Amount (₦)*, *Units (kWh)*, and *Billing Month*.
* **Editable Tariff Override:** Because tariff orders can shift across states, the user can tap to adjust the per-kWh rate to match the exact figure printed on their receipt.
* *Optional for Unmetered Users:* A quick checklist of basic shop/home appliances (e.g., fridge, fans, bulbs) to cross-check reasonable consumption.


3. **Step 3 — Audit Verdict Dashboard:**
* User lands on a color-coded verdict card:
* **Red ("Potential Overcharge / Shortfall Detected")**
* **Amber ("Hidden Deduction or Review Needed")**
* **Green ("Bill Aligns with Regulated Tariff & Cap")**


* **The Money Summary:** Displays side-by-side numbers in plain Naira (e.g., *"Amount Billed: ₦68,000 → Regulated Area Cap: ₦24,500 → Estimated Overcharge: ₦43,500"*).


4. **Step 4 — Local Language Voice Summary:**
* User taps **"Listen to Explanation"** and selects **English, Nigerian Pidgin, Yoruba, Hausa, or Igbo**.
* A clear voice explains why the bill was flagged and what steps the customer can take next.



---

### Flow 3: "20-Hour Promise vs. Feeder Reality" Check (Band A Users)

1. **Step 1 — Select Feeder Location:**
* If not already pulled from the bill, the user selects their DisCo and local feeder/neighborhood from a searchable dropdown.


2. **Step 2 — Visual Supply Scorecard:**
* Displays a simple visual bar comparing the **20-Hour Daily Regulatory Threshold** against **Logged Daily Power Hours** in that feeder over recent days.


3. **Step 3 — Report Today's Power Hours:**
* User can slide a simple bar (0 to 24 hours) to log how many hours of grid power they received over the past 24 hours.
* *Trust Rule:* Neighborhood supply shortfalls only receive a **"Community-Corroborated"** badge once at least three separate reports on the same feeder show consistent outage patterns.


4. **Step 4 — Remedy Eligibility Summary:**
* If supply repeatedly falls below 20 hours, BandWatch AI summarizes two potential regulatory remedies based on NERC rules (to be verified against active state or federal orders at submission):
* Eligibility to request a **Band Downgrade** (reducing the per-kWh tariff to match actual supply).
* Estimated **Shortfall Compensation Credit** (modeled on NERC's 20% compensation precedent for sustained Band A under-delivery).





---

### Flow 4: Smart Complaint & Regulatory Escalation Builder

Electricity dispute procedures in Nigeria typically expect consumers to notify their DisCo first before escalating to a regulator. BandWatch AI guides users through the proper channel automatically:

1. **Step 1 — DisCo Complaint Check:**
* App asks: *"Have you already reported this bill to your DisCo Customer Complaints Unit (CCU)?"*
* **If "No, Not Yet":** Generates a **Stage 1 Formal DisCo Dispute Letter** addressed to the user's specific DisCo CCU so they obtain an official complaint tracking number.
* **If "Yes, Still Unresolved":** Prompts the user to enter their DisCo complaint ticket number (or date submitted) and generates a **Stage 2 Regulatory Escalation Pack**.


2. **Step 2 — Automatic State vs. Federal Routing:**
* Because 16 Nigerian states hold state-level electricity regulatory authority alongside federal NERC (as of mid-2026), BandWatch AI checks the user's state and automatically addresses the escalation letter to either the **State Electricity Regulatory Commission** or the **Federal NERC Forum Office**.


3. **Step 3 — Export & Send:**
* User enters their name and contact details (used solely to populate the document).
* User taps **"Download Official PDF Pack"** (containing the formal letter, itemized calculation table, and bill copy) or **"Send via Email"** (which opens their email app pre-filled with the correct recipient address, subject line, and summary text).



---

## 4. Core Feature Specifications

| Feature Module | User-Facing Description | Key Acceptance Criteria (How We Know It Works) |
| --- | --- | --- |
| **1. Smart Bill & Token Scanner** | Reads photos or screenshots of paper estimated bills and prepaid token receipts. | Extracts DisCo, tariff band, Naira total, units, and deductions within seconds, and allows manual edits before calculating. |
| **2. Rule-Based Overcharge Calculator** | Compares billed amounts against official tariff bands (A–E) and NERC Monthly Energy Caps using fixed arithmetic rules rather than guesswork. | Produces consistent, repeatable Naira figures down to VAT and per-kWh differences, clearly showing every step of the math. |
| **3. Prepaid Deduction Unpacker** | Separates energy cost, VAT, and debt/arrears deductions on prepaid token receipts. | Flags cases where old arrears deductions conflict with regulatory protections or where the meter tariff band is misclassified. |
| **4. 20-Hour Band A Supply Tracker** | Visualizes daily power hours per feeder against the 20-hour Band A benchmark. | Clearly distinguishes simulated/historical baseline data from live user reports and requires at least 3 matching reports for community corroboration. |
| **5. Multilingual Voice Explainer** | Reads out the audit verdict and next steps in Pidgin, Yoruba, Hausa, Igbo, or English. | Audio plays smoothly on mobile browsers with one tap and uses everyday, non-legalistic phrasing. |
| **6. Dual-Jurisdiction Letter Builder** | Formats professional PDF complaint packs and pre-filled emails for DisCos, NERC, or State Regulators. | Selects Stage 1 (DisCo CCU) or Stage 2 (Federal/State Regulator) accurately and embeds a clear consumer-support disclaimer. |

---

## 5. Product Scope & Trust Safeguards

### Included in Phase 1 (MVP)

* No-login mobile and desktop web access.
* Three 1-tap sample personas for instant stakeholder demonstration.
* Verified default tariff and cap reference data for **three major DisCos (AEDC, Ikeja Electric, Eko Electric)**, plus manual tariff entry so customers from any of the 11 DisCos can still audit their bills accurately.
* Spoken audio summaries across five languages (English + four Nigerian languages).
* Downloadable PDF dispute pack and pre-filled email launcher.

### Planned for Phase 2 (Post-MVP Expansion)

* Automated monthly bill tracking and SMS/WhatsApp outage check-ins.
* Full automated tariff tables across all 11 DisCos and all active state regulatory commissions.
* Group petition mode enabling an entire street, market association, or estate on one feeder to co-sign a single Band A downgrade petition.

### Consumer Trust & Compliance Guardrails

* **Administrative Support Framing:** Every generated PDF and audit screen includes a plain-language note clarifying that BandWatch AI provides an administrative calculation worksheet to help consumers exercise regulatory rights—not formal legal representation.
* **Privacy by Design:** Uploaded bill photos are processed strictly to generate the user's audit and PDF pack without requiring permanent personal account storage in Phase 1.
* **Transparent Data Labeling:** Any pre-loaded feeder supply history used for demonstration is visibly labeled as *Sample Baseline Data* so users and reviewers can distinguish baseline illustrations from live user submissions.

---

## 6. Target Product Success Metrics (MVP Benchmarks)

* **Time to First Audit Verdict:** Under 60 seconds from uploading a clear bill photo to viewing the Naira overcharge summary.
* **Sample-to-Upload Conversion:** Strong share of first-time visitors who test a 1-tap sample case and subsequently audit their own receipt or share the tool.
* **Complaint Pack Completion Rate:** High proportion of users with a flagged overcharge who complete and download or email a Stage 1/Stage 2 dispute letter.
* **Accessibility Adoption:** Meaningful usage of the local-language voice playback button among mobile users.
