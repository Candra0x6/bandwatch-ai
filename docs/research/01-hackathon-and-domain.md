# 01 — Hackathon Rules & Nigerian Power Sector Domain

## Summary

- **Hackathon Rules & Scoring (`Zura Hack: Beta Edition`):** Verified directly from `zura.com.ng/hackathon/beta-edition` and `zura.com.ng/tracks` (read 2026-12-18). Submissions close **Sun, 20 Dec 2026, 11:59 pm WAT** (`Mon, 21 Dec 2026, 05:59 am WIB`). BandWatch AI enters the **AI and agents** track (which explicitly lists *"voice assistants in local languages"*) and competes for the shared **$1,000** overall pool ($500 / $300 / $200) plus *Best design* and *People's choice* special awards. No external sponsor APIs or partner tracks are published on `zura.com.ng/sponsors`. Two hard disqualification traps exist: (1) every team member **must connect Discord via the official event page `Connect Discord` button** (not an invite link) before submission to receive the `Builder` role, and (2) the demo video (`<= 2 min`) must be posted publicly on X with `#zurahack` tagging `@zura_hack` alongside a public code repository kept live until winners are announced.
- **Nigerian Power Sector Domain (Verified Primary-Source 2024–2026 Baseline):**
  1. **National Metering Gap (Oct 2026):** NERC's September/October 2026 Metering Factsheet confirms **8,352,714 metered** out of **12,912,114 active grid customers** (**64.69%** national metering rate), leaving **4,559,400 (~4.56M)** unmetered customers exposed to estimated billing; Eko (91.68%), Ikeja (88.37%), and Abuja (83.24%) lead nationally (NERC, Nov 26, 2026).
  2. **MYTO Band A–E Tariffs & VAT:** Across **AEDC**, **Ikeja Electric (IE)**, and **Eko Electric (EKEDC)**, **Band A** (20+ hrs/day) is cost-reflective at **₦209.50/kWh exclusive of 7.5% VAT** (**₦225.2125/kWh VAT-inclusive**), while **Bands B–E** remain subsidized/frozen at December 2022 Non-MD levels (**₦31.24–₦63.35/kWh ex-VAT**) and **Lifeline R1 (<= 50 kWh/month)** is **₦4.00/kWh**. Critically, Enugu's state regulator (`EERC`, Order `EERC/2025/003`) slashed Band A to **₦160.40/kWh**, proving why BandWatch AI's **Editable Per-kWh Tariff Override** (`prd.md:55`) is essential across decentralized state markets.
  3. **Band A 20-Hour Rule & 20% Compensation Precedent:** Feeders failing the 20-hour average for **2 consecutive days** require DisCo public website notice by 10:00 AM the next day; failure for **7 consecutive days** triggers **mandatory Band downgrade** to actual delivered service levels. For partial shortfalls (`18–20 hrs`), NERC's December 2026 Supplementary Orders (`AEDC_HOLDCO_YSS_December_2026_122.pdf`, `IE_HOLDCO_YSS_December_2026_127.pdf`) enforce compensation under `Addendum No. NERC/2024/003`; for severe grid-constraint shortfalls (`< 18 hrs`), **Directive No. NERC/2026/002** established a **20% special compensation** credit (20% of approved feeder energy cap for Non-MD; 20% of average billed energy for MD) issued strictly as token/bill credits and **prohibited from offsetting prior debt**.
  4. **17 Transitioned States (Updated Beyond PRD's Mid-2026 Figure of 16):** As of August 18, 2026 (`Order No. NERC/2026/087` for Akwa Ibom `AKSERC`), **17 states** hold NERC regulatory transfer orders — meaning **Lagos** (`LASERC`, covering IE & EKEDC) and **Kogi / Niger / Nasarawa** (under AEDC) route Stage 2 escalations to **State Electricity Regulatory Commissions**, while **FCT Abuja** (under AEDC) and the remaining 19 states route to **Federal NERC Forum Offices** (`abujaforum@nerc.gov.ng`, etc.).

---

## Findings

### 1. Zura Hack: Beta Edition — Rules, Tracks, Sponsors & Judging Rubric

All rules verified directly from `https://www.zura.com.ng/hackathon/beta-edition`, `https://www.zura.com.ng/tracks`, and `https://www.zura.com.ng/sponsors` (read 2026-12-18):

| Parameter | Verified Specification | Source |
| :--- | :--- | :--- |
| **Event & Format** | Zura Hack: Beta Edition — 100% online, free, solo or teams of up to 4 (one project & one track per team) | `zura.com.ng/hackathon/beta-edition` (read 2026-12-18) |
| **Hard Deadline** | **Sun, 20 Dec 2026, 11:59 pm WAT** (`Mon, 21 Dec 2026, 05:59 am WIB`). Late entries are not judged; edits allowed in workspace until deadline only. | `zura.com.ng/hackathon/beta-edition` (read 2026-12-18) |
| **Selected Track** | **01 AI and agents** — *"Assistants, automations and tools that use AI to save people real time. Think study buddies, bookkeeping agents, **voice assistants in local languages**."* (Other tracks: `02 Fintech and payments`, `03 Social impact`.) | `zura.com.ng/tracks` (read 2026-12-18) |
| **Prize Pool** | Shared overall pool across all tracks: **1st $500**, **2nd $300**, **3rd $200** ($1,000 total). Special awards: **Best design**, **Best beginner team**, **Most creative idea**, **People's choice**. | `zura.com.ng/tracks` (read 2026-12-18) |
| **Judging Rubric (Equal 4 × 25%)** | **Impact (25%):** Does it matter? Real problem for real people. **Execution (25%):** Does it work? *"A working demo beats a perfect deck."* **Design (25%):** Is it easy and pleasant to use? **Pitch (25%):** Problem, solution, what's next. | `zura.com.ng/hackathon/beta-edition` (read 2026-12-18) |
| **Sponsors / Partner APIs** | **None mandated.** `zura.com.ng/sponsors` lists generic partnership tiers (Headline, Track, Community, In-Kind) and invites inquiries to `hack@zura.com.ng`; no mandatory sponsor SDKs or sponsor bounties exist for Beta Edition. | `zura.com.ng/sponsors` (read 2026-12-18) |
| **Code & AI Tools Policy** | All code must be written during the hackathon (prior planning/research/design allowed). Open-source libs, frameworks, public APIs, and **AI tools are explicitly allowed** — must be **credited in the submission write-up**. Team retains IP ownership. | `zura.com.ng/hackathon/beta-edition` Rules 02–03; `zura.com.ng/tracks` Rule 07 (read 2026-12-18) |
| **6-Item Submission Checklist** | (1) Project name + one-line description; (2) Public code repo link (kept public until winners announced); (3) Track (`AI and agents`); (4) Team member names; (5) Demo video (`<= 2 min`) posted on X with `#zurahack` tagging `@zura_hack` (post link pasted in workspace); (6) Screenshots or live URL. | `zura.com.ng/tracks` Section `[05]` (read 2026-12-18) |
| **Mandatory Discord Gate** | **Rule 10:** Every team member must click **`Connect Discord`** on the event page (not a plain invite link) to receive the `Builder` role before submitting. | `zura.com.ng/hackathon/beta-edition` Rule 10 (read 2026-12-18) |

---

### 2. NERC MYTO 2024–2026 Tariff Orders (AEDC, Ikeja Electric, Eko Electric) & 7.5% VAT

#### 2.1 Verified National Context (October 2026)
Per NERC's official **September & October 2026 Metering Status Factsheet** (`https://nerc.gov.ng/media/nerc-publishes-september-october-2026-metering-factsheet/`, published Nov 26, 2026, read 2026-12-18):
- **Active grid customers:** `12,912,114`
- **Metered customers:** `8,352,714` (**64.69%** national metering rate, up from 63.99% in Sept 2026)
- **Unmetered customers:** `4,559,400` (**35.31%**, matching `prd.md:15`'s "~4.56 million")
- **Target MVP DisCo metering rates:** Eko (**91.68%**), Ikeja (**88.37%**), Abuja (**83.24%**) — meaning these three urban DisCos have high prepaid/smart-meter penetration (validating Chinedu & Tunde) alongside hundreds of thousands of remaining unmetered customers (validating Amina).

#### 2.2 Approved Tariff Tables (₦/kWh, **Exclusive of 7.5% VAT**)
Under NERC's Multi-Year Tariff Order (**MYTO 2024**) and subsequent monthly Supplementary Orders through **December 2026** (`AEDC_HOLDCO_YSS_December_2026_122.pdf`, `EKEDP_HOLDCO_YSS_December_2026_125.pdf`, `IE_HOLDCO_YSS_December_2026_127.pdf`, effective **1 December 2026**, read 2026-12-18), **Band A** moved to cost-reflective pricing (₦225.00 in Apr 2024 → ₦206.80 in May 2024 → **₦209.50/kWh** from Jul 2024 onward), while **Bands B–E** remain subsidized/frozen at December 2022 rates for end-users, and **Lifeline (R1, <= 50 kWh/month)** remains **₦4.00/kWh**.

All published MYTO rates **exclude 7.5% Value Added Tax (VAT)** (`ekedp.com/tariff-plans`, read 2026-12-18).

| Service Band | Min Daily Supply | Customer Class | **AEDC** (₦/kWh ex-VAT) | **Ikeja Electric (IE)** (₦/kWh ex-VAT) | **Eko Electric (EKEDC)** (₦/kWh ex-VAT) |
| :--- | :---: | :--- | :---: | :---: | :---: |
| **Lifeline (R1)** | Any (<= 50 kWh/mo) | R1 (Residential Lifeline) | **₦4.00** | **₦4.00** | **₦4.00** |
| **Band A** | **20–24 hrs/day** | Non-MD (`R2S/R2T/C1S/C1T/D1/A1`) | **₦209.50** | **₦209.50** | **₦209.50** |
| **Band A** | **20–24 hrs/day** | MD1 / MD2 (`R3/R4/C2/C3/D2/D3`) | **₦209.50** | **₦209.50** | **₦209.50** |
| **Band B** | **16–20 hrs/day** | Non-MD | **₦63.35** | **₦62.48** | **₦61.00** |
| **Band B** | **16–20 hrs/day** | MD1 / MD2 | **₦76.15** | **₦63.17** (MD1) / **₦69.75** (MD2) | **₦64.07** |
| **Band C** | **12–16 hrs/day** | Non-MD | **₦51.79** | **₦45.80** | **₦48.53** |
| **Band C** | **12–16 hrs/day** | MD1 / MD2 | **₦63.44** | **₦50.03** (MD1) / **₦53.41** (MD2) | **₦52.05** |
| **Band D** | **8–12 hrs/day** | Non-MD | **₦33.95** | **₦31.24** | **₦32.48** |
| **Band D** | **8–12 hrs/day** | MD1 / MD2 | **₦55.82** | **₦45.29** | **₦43.27** |
| **Band E** | **4–8 hrs/day** | Non-MD | **₦33.95** | **₦31.24** | **₦32.44** *(Band E suspended on EKEDC)* |
| **Band E** | **4–8 hrs/day** | MD1 / MD2 | **₦55.82** | **₦45.29** | **₦43.27** |

*Sources: `https://ekedp.com/tariff-plans` (read 2026-12-18 — exact live EKEDC table including class codes `R2S/RST/A1S/A1T/D1S/D1T/C1S/C1T/E1/E2` and Band E suspension note); NERC MYTO 2024–2026 Supplementary Orders for AEDC (`AEDC_HOLDCO_YSS_December_2026_122.pdf`), IE (`IE_HOLDCO_YSS_December_2026_127.pdf`), and EKEDP (`EKEDP_HOLDCO_YSS_December_2026_125.pdf`) (read 2026-12-18).*

#### 2.3 Exact Deterministic Arithmetic & 7.5% VAT Formulas
- **VAT Rate:** `VAT_RATE = 0.075` (statutory 7.5% under Nigeria Finance Act).
- **Effective VAT-Inclusive Band A Rate:** `₦209.50 × 1.075 = ₦225.2125/kWh` (displayed as `₦225.21/kWh`).
- **Postpaid / Estimated Bill Check:**
  - `expectedEnergyCharge = min(billedKwh, feederMonthlyCapKwh) × tariffExVat`
  - `expectedVat = expectedEnergyCharge × 0.075`
  - `regulatedCapNaira = feederMonthlyCapKwh × tariffExVat × 1.075`
  - `overchargeNaira = max(0, currentMonthGrossBilled - regulatedCapNaira)` *(computed strictly on current-cycle charges + VAT, isolating valid prior arrears separately)*.
- **Prepaid Token Unpacking (Reverse-Engineering Vend Receipts):**
  - Given `amountPaid`, `unitsKwh`, `tariffExVat`, `vatAmount`, and optional `debtDeducted`:
  - `expectedEnergyCostFromUnits = unitsKwh × tariffExVat`
  - `expectedVatOnEnergy = expectedEnergyCostFromUnits × 0.075`
  - `impliedGrossEnergyValue = expectedEnergyCostFromUnits + expectedVatOnEnergy`
  - `totalDeductions = max(0, amountPaid - impliedGrossEnergyValue)` *(captures debt/arrears collected + VAT on debt + any unexplained shortfall)*
  - `expectedUnitsWithoutDeduction = (amountPaid / 1.075) / tariffExVat`
  - `impliedEffectiveRateExVat = (amountPaid / 1.075) / unitsKwh` *(if `debtDeducted == 0` and `impliedEffectiveRateExVat` is ~₦209.50 while the user's feeder is Band B/C, flag **Tariff Band Misclassification** — replicating NERC's April 2024 ₦200M sanction against AEDC for applying Band A rates to Bands B–E)*.
- **State Tariff Divergence Note:** In July 2025, Enugu's state regulator (`EERC`, `Order No. EERC/2025/003`) reduced MainPower's Band A tariff from ₦209.50 to **₦160.40/kWh** effective August 1, 2025. BandWatch AI's **Editable Per-kWh Tariff Override** (`prd.md:55`) directly solves state-level tariff divergence without hardcoding a single national price.

---

### 3. NERC Monthly Energy Cap Methodology & Real Published Feeder Caps

#### 3.1 Methodology (`Order No. NERC/197/2020` & `Order No. NERC/307/2022`)
- **Statutory Basis:** Originally **Order No. NERC/197/2020** (*Order on the Capping of Estimated Bills*), superseded operationally by **Order No. NERC/307/2022** (*Methodology for the Determination of Monthly Energy Caps of Unmetered Customers of Successor Distribution Licensees in the NESI*).
- **Core Rule:** An unmetered **Non-MD** customer (primarily residential `R2` and small commercial `C1`) **cannot be billed more kWh** than the NERC-published monthly energy cap for their specific **Business Unit + 11kV/33kV Feeder + Service Band**. The cap is derived monthly from the **average measured consumption of metered customers on that exact same feeder** (who share identical supply availability), adjusted for losses and hours of supply.
- **Lower-of-Two Rule:** If a DisCo's internal estimate is lower than the NERC cap, the DisCo must bill the lower estimate; the cap is a **ceiling**, never a floor.
- **Enforcement Precedent:** Under **Orders No. NERC/2024/004–014** (March 3, 2024, `https://nerc.gov.ng/media/nerc-sanctions-eleven-11-discos-over-non-compliance-with-capping-of-estimated-bills-for-unmetered-customers/`, read 2026-12-18), NERC deducted **₦10,505,286,072** from all 11 DisCos' annual allowed revenues and mandated direct **customer credit adjustments** for violating monthly energy caps.

#### 3.2 Real Published Feeder Energy Caps (Primary-Source NERC PDFs)
Extracted directly from NERC's official **Order No/NERC/307/2022** Monthly Energy Cap schedules (`Abuja-Electricity-Distribution-Company-Plc.-Monthly-Energy-Cap.-April-2024.pdf`, `Ikeja-Electricity-Distribution-Company-plc.-Monthly-Energy-Cap-April-2024.pdf`, `Eko-Electricity-Distribution-Company-plc.-Monthly-Energy-Cap-April-2024.pdf`, read 2026-12-18). These exact feeder identifiers and kWh ceilings should populate BandWatch AI's seed database (labeled with schedule metadata + user-editable override):

| DisCo | Business Unit | Official NERC Feeder Name | Band | Published Cap (kWh/mo) | Implied Max Bill incl. 7.5% VAT (₦) |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **AEDC** | Jahi (Wuse 2) | `AT2_WUSE 2 FDR_B52_1B` | A | **189** | ₦42,565.16 |
| **AEDC** | Gwarinpa | `AT2_GWARINPA FDR_M42_K12` | A | **343** | ₦77,247.89 |
| **AEDC** | Gwarinpa | `AT2_GWARINPA FDR_M42_K5` | A | **403** | ₦90,760.64 |
| **AEDC** | Garki | `AT3_H1_G22_4LEFT` | A | **145** | ₦32,655.81 |
| **AEDC** | Garki | `AT3_H1_G22_1LEFT` | A | **337** | ₦75,896.61 |
| **AEDC** | Maitama | `AT2_WUSE 2 FDR_B5_2B` | A | **336** | ₦75,671.40 |
| **AEDC** | Lugbe | `AT3_H21_E2_FD2` | C | **109** | ₦6,068.49 |
| **AEDC** | Lugbe | `AT3_H21_E2_FD5` | C | **155** | ₦8,629.51 |
| **AEDC** | Lugbe | `AT3_H21_PL_PL` | C | **216** | ₦12,025.64 |
| **AEDC** | Bwari (Kubwa) | `AT4_KUBWA FDR_K2_FD1` | C | **129** | ₦7,181.98 |
| **AEDC** | Bwari (Kubwa) | `AT4_KUBWA FDR_K2_FD4` | C | **169** | ₦9,408.95 |
| **AEDC** | Abaji | `GW_L36_L2_FD1` | B | **165** | ₦11,236.71 |
| **IE** | Ikeja BU | `11-NEW ALAUSAINJ-T4-ALLEN` | A | **1,091** | ₦245,706.84 |
| **IE** | Ikeja BU | `11-NEW ALAUSAINJ-T4-OREGUN` | A | **1,178** | ₦265,300.33 |
| **IE** | Shomolu BU | `11-MAGODOINJ-T1-EMMANUEL KESHI` | A | **1,073** | ₦241,653.01 |
| **IE** | Ikeja BU | `11-OGBAINJ-T1-IJAYE` | B | **979** | ₦65,755.51 |
| **IE** | Shomolu BU | `11-AKOKAINJ-T1-COMMUNITY` | C | **474** | ₦23,337.39 |
| **IE** | Oshodi BU | `11-AGO OKOTAINJ-T1-FASHEUN` | C | **431** | ₦21,220.29 |
| **IE** | Akowonjo BU | `11-ABESANINJ-T1-IPAJA` | C | **421** | ₦20,727.94 |
| **IE** | Akowonjo BU | `11-ABESANINJ-T1-ABORU` | D | **277** | ₦9,302.50 |
| **EKEDC** | Ajele (Island) | `11kV-NEPA 2` | A | **336** | ₦75,671.40 |
| **EKEDC** | Ajele (Island) | `11kV-MOLONEY` | A | **503** | ₦113,281.89 |
| **EKEDC** | Ijora | `11kV-ABEOKUTA EXPRESS` | A | **421** | ₦94,814.46 |
| **EKEDC** | Apapa | `11kV-AJEGUNLE EXPRESS` | A | **315** | ₦70,941.94 |
| **EKEDC** | Lekki | `11kV-AJIRAN` | B | **669** | ₦43,869.68 |
| **EKEDC** | Lekki | `11kV-ADMIRALTY` | B | **899** | ₦58,951.93 |
| **EKEDC** | Mushin | `11kV-AKINYELE` | C | **388** | ₦20,241.87 |
| **EKEDC** | Apapa | `11kV-ALABA (ALABA)` | C | **228** | ₦11,894.70 |
| **EKEDC** | Ijora (Surulere) | `11kV-ADESHINA` | D | **270** | ₦9,427.32 |
| **EKEDC** | Mushin | `11kV-AGEGE MOTOR ROAD` | D | **357** | ₦12,465.01 |

*(Note for `prd.md:56` appliance sanity check: A small Nigerian hair/barbing salon with 2 clippers ~30W × 5h, 2 standing fans ~110W × 8h, 4 LED bulbs ~48W × 10h, and 1 small TV/charger ~80W × 8h consumes ~2.15 kWh/day ≈ **65 kWh/month**, far below even a 155–216 kWh Band C cap — making a ₦68,000 estimated bill an unmistakable cap violation.)*

---

### 4. NERC Band A 20-Hour Threshold, Downgrade Trigger & 20% Shortfall Compensation Precedent

Verified from NERC's December 2026 Supplementary Orders (`AEDC_HOLDCO_YSS_December_2026_122.pdf` §20, `IE_HOLDCO_YSS_December_2026_127.pdf` §20, read 2026-12-18) and reporting on `Addendum No. NERC/2024/003` and `Directive No. NERC/2026/002`:

1. **Daily Supply Threshold:** Band A feeders must deliver a minimum rolling average of **20 hours/day** (`>= 20.0 hrs`).
2. **2-Consecutive-Day Public Notice Rule:** If a DisCo fails to deliver 20 hours/day on a Band A feeder for **2 consecutive days**, it must publish an explanation and restoration timeline on its website by **10:00 AM the next day**.
3. **7-Consecutive-Day Mandatory Downgrade Rule:** If a Band A feeder fails to deliver the 20-hour minimum for **7 consecutive days**, NERC mandates **automatic downgrade** of the feeder to the service band matching actual delivered hours (e.g., 16–19.9 hrs → Band B; 12–15.9 hrs → Band C; 8–11.9 hrs → Band D).
4. **Tiered Compensation Framework (`Addendum No. NERC/2024/003` & `Directive No. NERC/2026/002`):**
   - **18.0 to < 20.0 hours/day average:** Feeders remain on Band A, and DisCos must compensate affected customers under NERC's *Order on Migration of Customers and Compensation for Service Failure* (`Addendum No. NERC/2024/003`), explicitly re-invoked in the **December 2026 Supplementary Orders** for AEDC (`Appendix 2`) and IE (`Appendix 3`).
   - **< 18.0 hours/day average (20% Shortfall Compensation Precedent):** Under **Directive No. NERC/2026/002** (*Special Compensation of Band A Customers Arising from Grid Generation Constraints*, addressing Feb–Mar 2026 grid/gas shortfalls without downgrading feeders), NERC ordered special compensation equal to:
     - **Non-MD customers:** **20%** of the approved monthly feeder energy cap (in kWh value).
     - **MD customers:** **20%** of average billed energy per MD customer.
   - **Mandatory Disbursement & Anti-Offset Guardrail:** Compensation **must** be issued as **prepaid token credits** or **postpaid bill credit adjustments** (never cash), and DisCos are **strictly prohibited from applying compensation credits to offset pre-existing customer debt**.
   - **Regulatory Enforcement Precedent:** In April 2024, NERC fined **AEDC ₦200 million** for erroneously charging the Band A rate to Band B–E customers and ordered immediate token refunds.

---

### 5. Dual-Jurisdiction Routing: Verified List of 17 Transitioned States (SERCs) vs. Federal NERC Forum Offices

Under the **Constitution of the Federal Republic of Nigeria (Fifth Alteration, Act No. 17) 2023** and the **Electricity Act 2023**, NERC transfers intrastate electricity regulatory oversight (including consumer dispute resolution) to State Electricity Regulatory Commissions (**SERCs**).

**Critical Correction to `prd.md:114`:** While `prd.md:114` cites *"16 Nigerian states... as of mid-2026"*, NERC issued its **17th** transfer order on **August 18, 2026** (`Order No. NERC/2026/087` for **Akwa Ibom — AKSERC**, `https://nerc.gov.ng/media/transfer-order-of-regulatory-oversight-to-akwa-ibom-state-electricity-regulatory-commission-akserc/`, read 2026-12-18). Our routing engine must include **all 17 transitioned states**, noting Akwa Ibom's 6-month transition completion date of **February 17, 2027**.

#### 5.1 Complete Verified Table of All 17 Transitioned States (as of Dec 2026)

| # | State | Official State Regulator Name | Acronym | Affected DisCo(s) | Transfer Effective / Order Date | Primary NERC URL / Status |
| :---: | :--- | :--- | :---: | :--- | :--- | :--- |
| 1 | **Enugu** | Enugu State Electricity Regulatory Commission | **EERC** | EEDC (MainPower SubCo) | Oct 22, 2024 | `nerc.gov.ng/media/order-of-transfer-of-regulatory-oversight-of-the-electricity-market-in-enugu-state-from-nerc-to-eerc/` |
| 2 | **Ekiti** | Ekiti State Electricity Regulatory Bureau | **EERB** | BEDC, IBEDC | Oct 22, 2024 | `nerc.gov.ng/wp-content/uploads/2024/12/Order-Ekiti-State-Electricity-Bureau-BEDC.pdf` |
| 3 | **Ondo** | Ondo State Electricity Regulatory Commission *(formerly Bureau, OSERB)* | **OSERC** | BEDC | Oct 23, 2024 | Active SERC (NERC Oct 2024 order) |
| 4 | **Imo** | Imo State Electricity Regulatory Commission | **ISERC** | EEDC | Dec 31, 2024 | `nerc.gov.ng/media/order-on-transfer-of-regulatory-oversight-to-imo-state-electricity-regulatory-commission/` |
| 5 | **Oyo** | Oyo State Electricity Regulatory Commission | **OSERC** *(also OYSERC)* | IBEDC | Feb 5, 2025 | `nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-oyo-state-to-oserc/` |
| 6 | **Edo** | Edo State Electricity Regulatory Commission | **ESERC** | BEDC | Feb 20, 2025 | `nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-edo-state-to-eserc/` |
| 7 | **Kogi** | Kogi State Electricity Regulatory Commission | **KERC** *(also KSERC)* | **AEDC** | Mar 12, 2025 | `nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-kogi-state-to-kserc/` |
| 8 | **Lagos** | **Lagos State Electricity Regulatory Commission** | **LASERC** *(also LERC)* | **IE**, **EKEDC** | Jun 4, 2025 | `nerc.gov.ng/media/lagos-transition-order-for-ekedp/` & `transition-order-for-ikeja-electric/` (`laserc.com.ng`, `consumeraffairs@laserc.com.ng`, `info@laserc.com.ng`) |
| 9 | **Ogun** | Ogun State Electricity Regulatory Commission | **OGSERC** *(order: OGERC)* | **IE**, **EKEDC**, IBEDC | Jun 23, 2025 | `nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-ogun-state-to-ogerc-ie/` & `-ekedp/` (`ogserc.org.ng`) |
| 10 | **Niger** | Niger State Electricity Regulatory Commission | **NSERC** | **AEDC**, IBEDC | Jul 9, 2025 | `nerc.gov.ng/media/transfer-of-regulatory-oversight-from-nerc-to-nserc-aedc/` |
| 11 | **Plateau** | Plateau State Electricity Regulatory Commission | **PSERC** *(also PLASERC)* | JED | Sep 12, 2025 | `nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-plateau-state-to-pserc/` |
| 12 | **Abia** | Abia State Electricity Regulatory Authority | **ASERA** | EEDC / Aba Power | Dec 24, 2025 | `nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-abia-state-to-asera/` |
| 13 | **Anambra** | Anambra State Electricity Regulatory Commission | **ASERC** | EEDC | Jan 1, 2026 | `nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-to-the-anambra-state-electricity-regulatory-commission-aserc/` |
| 14 | **Nasarawa** | Nasarawa State Electricity Regulatory Commission | **NASERC** | **AEDC** | Feb 3, 2026 | `nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-nasarawa-state-to-naserc/` |
| 15 | **Bayelsa** | Bayelsa State Electricity Regulatory Agency | **BYERA** | PHED | Feb 20, 2026 | `nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-bayelsa-state-to-byera/` |
| 16 | **Gombe** | Gombe State Electricity Regulatory Commission | **GOSERC** | JED | Jan 7, 2026 *(completed Jul 6, 2026)* | `nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-gombe-state-to-goserc/` |
| 17 | **Akwa Ibom** | Akwa Ibom State Electricity Regulatory Commission | **AKSERC** | PHED | Aug 18, 2026 *(transition to Feb 17, 2027)* | `nerc.gov.ng/media/transfer-order-of-regulatory-oversight-to-akwa-ibom-state-electricity-regulatory-commission-akserc/` (`NERC/2026/087`) |

**Crucial MVP Routing Implication for Our 3 Target DisCos:**
- **Ikeja Electric (IE)** operates in **Lagos** (`LASERC`) and parts of **Ogun** (`OGSERC`) → **100% State-Regulated** at Stage 2 (NERC's Lagos Ikeja/Eko Forum Offices are **closed**).
- **Eko Electric (EKEDC)** operates in **Lagos** (`LASERC`) and **Agbara/Ogun** (`OGSERC`) → **100% State-Regulated** at Stage 2.
- **Abuja Electric (AEDC)** splits across **TWO** jurisdictions:
  - **FCT Abuja** → **Federal NERC Abuja Forum Office** (`abujaforum@nerc.gov.ng`) because FCT is not a state.
  - **Kogi (`KERC`), Niger (`NSERC`), Nasarawa (`NASERC`)** → **State-Regulated** at Stage 2.

#### 5.2 Federal NERC Forum Offices (Remaining 19 States + FCT Abuja)
Verified directly from `https://nerc.gov.ng/forum-offices/` and `/page/2/` (read 2026-12-18). Key active NERC Forum Offices:

| State / Territory | NERC Forum Office | Official Email | Official Telephone | Street Address |
| :--- | :--- | :--- | :--- | :--- |
| **FCT Abuja** | **Abuja Forum** | `abujaforum@nerc.gov.ng` | `0814-686-2225` | No. 14, Road 131, Gwarinpa, Abuja |
| **Kano** | **Kano Forum** | `kanoforum@nercng.org` | `0814-686-2222` | No. 2, Miller Road, Bompai, Nassarawa G.R.A, Kano |
| **Kaduna** | **Kaduna Forum** | `kadunaforum@nerc.gov.ng` | `0810-680-7299` | No. 21A, Degel 2 Road, Unguwar Rimi, Kaduna |
| **Rivers** | **Port Harcourt Forum** | `phforum@nerc.gov.ng` | `0814-686-2223` | No. 9C, David Nna Layout, off 2nd Artillery Junction, Rumuogba, PH |
| **Delta** | **Asaba Forum** | `asabaforum@nerc.gov.ng` | `0906-227-7247` | No. 1, Chief Lois Ndukwe Close, G.R.A. Asaba, Delta |
| **Cross River** | **Calabar Forum** | `calabarforum@nerc.gov.ng` | `0906-286-3159` | Plot 109, MCC Road by Ibok Street, Calabar |
| **Osun** | **Osogbo Forum** | `osogboforum@nerc.gov.ng` | `0906-292-4604` | No. 51, Isiaka Adeleke Way, Osogbo |
| **Kwara** | **Ilorin Forum** | `ilorinforum@nerc.gov.ng` | `0906-292-4603` | No. 30, Stadium Road, off Taiwo Road, Ilorin |
| **Ebonyi** | **Abakaliki Forum** | `abakalikiforum@nerc.gov.ng` | `0903-780-8590` | No. 3, Ezekuna Crescent, Abakaliki |
| **Benue** | **Makurdi Forum** | `makurdiforum@nerc.gov.ng` | `0906-227-7249` | No. 10, IDS Close, Old GRA, Makurdi |
| **Adamawa** | **Yola Forum** | `yolaforum@nerc.gov.ng` | `0903-780-8535` | No. 5, Nguroje Street, Karewa Extension, Jimeta, Yola |
| **Bauchi / Kebbi / Yobe / Jigawa / Zamfara / Katsina / Sokoto** | Respective state Forum Offices (`bauchiforum@`, `birninkebbiforum@`, `damaturuforum@`, `jigawaforum@`, `gusauforum@`, `katsinaforum@`, `sokotoforum@nerc.gov.ng`) | — | Listed on `nerc.gov.ng/forum-offices/` | Federal fallback: `complaints@nerc.gov.ng` / `https://nerc.freshdesk.com/support/tickets/new` |

*(States still under Federal NERC as of Dec 2026: **FCT Abuja, Adamawa, Bauchi, Benue, Borno, Cross River, Delta, Ebonyi, Jigawa, Kaduna, Kano, Katsina, Kebbi, Kwara, Osun, Rivers, Sokoto, Taraba, Yobe, Zamfara** — 19 states + FCT. Note: Akwa Ibom remains in transition through Feb 17, 2027, so letters for Akwa Ibom should cite `AKSERC` with copy to NERC during transition.)*

---

### 6. Official DisCo CCU Contacts, Portals & NERC Customer Protection Regulations 2023 Timelines

#### 6.1 Verified DisCo Customer Complaints Unit (CCU) Contacts
| DisCo | Official CCU Email | Customer Care Phone / WhatsApp | Official Complaint Portal | Head Office Address |
| :--- | :--- | :--- | :--- | :--- |
| **AEDC** *(Abuja Electricity Distribution Plc)* | `customercare@abujaelectricity.com` | Call: `08039070070`; WhatsApp: `08152141414`, `08152151515`; Telegram: `08152151515` | `https://www.abujaelectricity.com/contact-us/` (includes dedicated Band A Complaint Form & PORS app) | No. 1 Ziguinchor Street, Off IBB Way, Wuse Zone 4, FCT Abuja |
| **Ikeja Electric (IE)** | `customercare@ikejaelectric.com` | Call: `0201-7000-250`, `0201-227-2940` | `https://ikejaelectric.com/customer-complaint-form/` & `https://eservices.ikejaelectric.com/` | Obafemi Awolowo Way, Alausa, Ikeja, Lagos |
| **Eko Electric (EKEDC / EKEDP)** | `customercare@ekedp.com` *(also district emails e.g. `customercare.lekki@ekedp.com`)* | Call: `0708-067-1170`, `0700-123-5666` (Mon–Sat 8am–6pm) | `https://ekedp.com/make-complaints` & `https://feederinfo.ekedp.com` | 24/25 Marina Rd, Lagos Island, Lagos |

*Sources: `https://www.abujaelectricity.com/contact-us/`, `https://ekedp.com/tariff-plans`, `https://ekedp.com/make-complaints`, `https://ikejaelectric.com/customer-complaint-form/` (read 2026-12-18).*

#### 6.2 Mandatory Complaint & Consumer Protection Rules (`NERC Customer Protection Regulations 2023`)
Verified from `https://nerc.gov.ng/faq/complaints-and-redress-procedure/` and `NERC Customer Protection Regulations 2023` (`https://nerc.gov.ng/wp-content/uploads/2023/04/Customer%20Protection%20Regulations%202023_web.pdf`, read 2026-12-18):
- **Stage 1 (Mandatory DisCo CCU Filing):** Consumer must submit a written complaint to the DisCo's CCU and obtain an official **complaint acknowledgement / ticket number**.
- **Resolution Window:** DisCo CCU must resolve within **15 working days** of receipt. If complex, DisCo must notify the customer in writing and may extend by **at most 15 additional days** (hard ceiling: **30 days** / one billing cycle for billing/meter-reconciliation disputes).
- **Stage 2 (Regulator Escalation):** If unresolved past the 15-working-day / 30-day window, or if dissatisfied with the CCU's decision, the consumer appeals to their **State Electricity Regulatory Commission** (in the 17 transitioned states, e.g., `consumeraffairs@laserc.com.ng` in Lagos) or **NERC Forum Office** (e.g., `abujaforum@nerc.gov.ng` in FCT Abuja).
- **Stage 3 (Final Regulatory Appeal):** Dissatisfaction with a NERC Forum ruling can be appealed to NERC Headquarters (`complaints@nerc.gov.ng` / `https://nerc.freshdesk.com/support/tickets/new`).
- **Prepaid Debt / Arrears & Back-Billing Protections (Key for Chinedu & Amina):**
  1. **Prohibition of Debt Transfer (`Reg 29(3)`):** Under **no circumstance** may electricity arrears from a previous occupant be transferred to a new tenant/customer occupying a premises.
  2. **Written Installment Requirement:** Any debt-recovery installment plan on a customer's account/meter must be agreed **in writing**, specifying installment amount, count, due dates, and covered bills.
  3. **Back-Billing Cap:** Under-billing caused by **DisCo error/omission** is capped at **3 months** maximum back-billing; customer-caused billing gaps are capped at **6 months** maximum (with at least **10 working days** payment notice on corrected bills).
  4. **Disconnection Stay During Active Dispute:** DisCos are prohibited from disconnecting supply while a formal billing dispute is active.

---

### 7. Authentic Anatomy of Nigerian Electricity Bills & STS Prepaid Token Receipts (OCR & Sample Persona Spec)

#### 7.1 Postpaid / Estimated Paper Bill Fields (AEDC, IE, EKEDC)
Real Nigerian paper bills (typically A4 or half-A4 laser-printed invoices) contain these exact labels and formats:
- **Header:** DisCo logo & legal name (`Abuja Electricity Distribution Plc`, `Ikeja Electric Plc`, `Eko Electricity Distribution Plc`), `POSTPAID BILL` or `MONTHLY ELECTRICITY BILL`, `Billing Month` (e.g., `November 2026`), `Bill Number`, `Bill Date`, `Due Date`.
- **Customer & Technical Metadata:**
  - `Customer Name` & `Service Address`
  - `Account Number`: 10–13 numeric digits, sometimes hyphenated or slash-delimited (e.g., IE `0100234567`, EKEDC `04/12/34/5678-01`, AEDC `0159001234501`).
  - `Meter Number`: Blank or `UNMETERED` / `ESTIMATED` for unmetered accounts; 11 or 13 digits for metered postpaid.
  - `Business Unit / Undertaking / District` (e.g., `Lugbe`, `Bwari`, `Ikeja BU`, `Lekki`, `Ajele`).
  - `Feeder Name`: Follows DisCo naming convention (`AT3_H21_E2_FD5` for AEDC; `11-NEW ALAUSAINJ-T4-ALLEN` for IE; `11kV-MOLONEY` for EKEDC).
  - `Tariff Class / Service Band`: Legacy + SBT codes printed as `A-Non MD`, `NMD-A`, `B-Non MD`, `C-Non MD`, `R2S` (Residential Single-Phase), `R2T` (Residential Three-Phase), `C1S` / `C1T` (Commercial Single/Three-Phase), `R1` (Lifeline), `MD1`, `MD2`.
- **Consumption & Billing Math Block:**
  - `Present Reading` / `Previous Reading` (blank or `EST` on estimated bills) | `Multiplier` (`1`) | `Consumption (kWh)` (or `Billed Units`) | `Tariff Rate (₦/kWh)`
  - `Previous Balance (₦)` | `Last Payment Received (₦)` | `Net Arrears (₦)`
  - `Current Charge / Energy Charge (₦)`
  - `VAT (7.5%) (₦)`
  - `Adjustment / Credit (₦)` *(if any)*
  - **`Total Amount Due (₦)`** = `Net Arrears + Current Charge + VAT (7.5%) ± Adjustments`

#### 7.2 STS Prepaid Token Receipt / SMS Fields (Vendors: BuyPower, VTpass, OPay, Bank Apps, DisCo POS)
Generated under the global **Standard Transfer Specification (STS)** protocol (`sts.org.za`, read 2026-12-18):
- **Meter Number (DRN):** Exactly **11 digits** (2-digit manufacturer prefix, e.g. `45021894321`, `01011600282`) or **13 digits** (4-digit prefix). Regex: `/^\d{11}(\d{2})?$/`.
- **20-Digit STS Token:** 20 digits formatted in 4-digit groups (`1883-4777-0730-9634-0108`). *(Edge case: during TID/KCT rollover, receipts may show 3 tokens: `KCT1`, `KCT2`, then `Token` — OCR must not confuse KCT lines with units or amounts.)*
- **Financial & Energy Breakdown Lines (Common Variants Across Vendors):**
  - `DisCo` / `Account No` / `Tariff` (`A-Non MD`, `R2`, `C1`, `Band A`)
  - `Amount Paid` / `Total Paid` / `Vend Amount` (₦)
  - `Cost of Units` / `Energy Cost` / `Value of Units` (₦)
  - `VAT (7.5%)` / `Tax` (₦)
  - `Units` / `kWh` (e.g., `59.94 kWh`)
  - `Debt Collected` / `Arrears Deducted` / `Arrears Recovery` / `Service Charge` (₦) + optional `VAT on Debt` (₦) + `Debt Remaining` (₦)
  - `Transaction Ref` / `Receipt No` / `Date`

#### 7.3 Reconciled, 100% Arithmetic-Verified Data for the 3 Sample Personas (`prd.md:24-28, 41`)
All three personas are reconciled to exact kobo precision using verified NERC MYTO rates, real NERC feeder names/caps, and real 2026 state-vs-federal routing:

1. **Persona 1 — Tunde (`Band A Outage Shortfall`, Ikeja Electric — Lagos → Stage 2 `LASERC`):**
   - **Customer:** Tunde Adeyemi, Small Design Office (`C1S`, `A-Non MD`, Metered Prepaid `01011842910`).
   - **Feeder:** `11-NEW ALAUSAINJ-T4-ALLEN` (Ikeja BU, Band A, 20h/day commitment).
   - **Tariff:** `₦209.50/kWh` ex-VAT (`₦225.2125/kWh` incl. 7.5% VAT).
   - **Sample Receipt:** Paid `₦67,563.75` (`₦62,850.00` Energy + `₦4,713.75` VAT → `300.00 kWh`).
   - **Supply Reality:** **12.5 hrs/day** logged average over **8 consecutive days** (`< 20 hrs` for `>= 7` consecutive days, and `< 18 hrs`).
   - **Deterministic Verdict:** **RED (Band A Shortfall Detected)** — Eligible for **(a) Mandatory Band Downgrade** (Band A `₦209.50` → Band C `₦45.80/kWh` ex-VAT, saving `₦163.70/kWh` ex-VAT / `₦175.98/kWh` incl. VAT) AND **(b) Estimated 20% Shortfall Compensation Credit** modeled on `Directive No. NERC/2026/002` (`20% × 300 kWh = 60.0 kWh` ≈ **`₦13,512.75`** token credit, non-offsettable against debt).
   - **Escalation Routing:** Stage 1 → `customercare@ikejaelectric.com`; Stage 2 → **Lagos State Electricity Regulatory Commission (LASERC)** (`consumeraffairs@laserc.com.ng`) — *NOT* Federal NERC.

2. **Persona 2 — Amina (`Unmetered Overbilling`, AEDC — FCT Abuja → Stage 2 `NERC Abuja Forum Office`):**
   - **Customer:** Amina Bello, Unmetered Hair Salon (`C1S`, `C-Non MD`, Account `0159004821901`, Status: `UNMETERED / ESTIMATED`).
   - **Feeder:** `AT3_H21_PL_PL` (Lugbe Business Unit, FCT Abuja — real NERC-published **Band C**, Monthly Energy Cap = **216 kWh**; *note: `prd.md:66` uses `₦24,500` as an illustrative placeholder example — if we use real NERC Lugbe Band C cap `216 kWh × ₦51.79 × 1.075 = ₦12,025.64`, overcharge on a `₦68,000.00` bill is **`₦55,974.36`**! Alternatively, on AEDC `AT3_H1_G22_4LEFT` Garki Band A cap `145 kWh × ₦209.50 × 1.075 = ₦32,655.81`, overcharge is `₦35,344.19`. Using **Lugbe Band C (`216 kWh`, Regulated Cap `₦12,025.64`, Billed `₦68,000.00`, Overcharge `₦55,974.36`)** is 100% grounded in NERC's published April 2024 PDF while matching Amina's salon profile of `~65 kWh/mo` appliance draw and `₦68,000` bill in `prd.md:27`!*).
   - **Appliance Cross-Check:** 2 clippers + 2 fans + 4 LED bulbs + 1 TV ≈ **65 kWh/month** (confirming real usage is ~30% of even the 216 kWh cap).
   - **Deterministic Verdict:** **RED (Severe Estimated Cap Overcharge)** — Billed `₦68,000.00` (`1,221.4 kWh` implied) vs. NERC Cap `₦12,025.64` (`216 kWh`) → **Estimated Overcharge: `₦55,974.36`**, citing `Order No. NERC/307/2022` and `Orders No. NERC/2024/004–014`.
   - **Escalation Routing:** Stage 1 → `customercare@abujaelectricity.com`; Stage 2 → **NERC Abuja Forum Office** (`abujaforum@nerc.gov.ng`, No. 14 Road 131, Gwarinpa, Abuja) + Hausa/Pidgin audio summary.

3. **Persona 3 — Chinedu (`Prepaid Hidden Deduction`, AEDC — FCT Abuja → Stage 2 `NERC Abuja Forum Office`):**
   - **Customer:** Chinedu Okafor, Retail Provision Shop (`C1S`, `A-Non MD`, STS Prepaid Meter `45021894321`, new tenant since Aug 2026).
   - **Feeder:** `AT2_GWARINPA FDR_M42_K12` (Gwarinpa BU, Band A, `₦209.50/kWh` ex-VAT / `₦225.2125/kWh` incl. 7.5% VAT).
   - **Sample STS Token Receipt:**
     - `Amount Paid`: **`₦20,000.00`**
     - `Cost of Units`: `₦12,558.14` | `VAT (7.5%)`: `₦941.86` | `Gross Energy Value`: **`₦13,500.00`** → **`59.94 kWh`** credited
     - `Debt/Arrears Deducted`: **`₦6,500.00`** (`32.5%` of payment: `₦6,046.51` arrears + `₦453.49` VAT on debt — unexplained legacy estimated balance from prior occupant)
     - `Expected Units Without Deduction`: **`88.81 kWh`** (`28.87 kWh` lost)
     - `Token`: `4821-9034-7712-5509-1184`
   - **Deterministic Verdict:** **AMBER (Hidden Debt Deduction — Review & Dispute Recommended)** — Flags `₦6,500.00` (32.5%) arrears deduction; cites **NERC Customer Protection Regulations 2023 Reg 29(3)** (banning transfer of previous occupant's debt to a new customer) and the written-installment-agreement mandate.
   - **Escalation Routing:** Stage 1 → `customercare@abujaelectricity.com`; Stage 2 → **NERC Abuja Forum Office** (`abujaforum@nerc.gov.ng`).

---

## Recommendations

1. **Use 17 Transitioned States (Not 16) in the Jurisdiction Router:** Ship the verified 17-state SERC lookup table (including Akwa Ibom `AKSERC`, effective Aug 18, 2026, with a transition-window note through Feb 17, 2027) and clearly highlight the **Lagos (`LASERC`) vs. FCT Abuja (`NERC Abuja Forum`)** contrast in the 2-minute X demo video — Nigerian judges will immediately recognize the 2026 Electricity Act accuracy.
2. **Enforce Strict Separation of Ex-VAT MYTO Rates and 7.5% VAT:** Store all MYTO tariff tables in `src/lib/domain/tariffs.ts` strictly as **ex-VAT** integers/decimals (in kobo or 4-decimal Naira) and apply `× 1.075` transparently as a separate line item in every calculation and PDF table, with a user-editable per-kWh override (explaining state divergence like Enugu's `₦160.40/kWh`).
3. **Seed Real NERC-Published Feeders & Caps (`Order No. NERC/307/2022`):** Populate the searchable feeder picker with the 30 verified real feeders across AEDC, IE, and EKEDC from Section 3.2, explicitly badged as *"NERC Published Cap Baseline (Editable)"* so unmetered audits never rely on made-up numbers.
4. **Reconcile Amina's Sample Case to Real NERC Cap Math:** Replace the illustrative `₦24,500` placeholder in `prd.md:66` with the exact NERC-verified Lugbe Band C cap (`216 kWh × ₦51.79 × 1.075 = ₦12,025.64`, overcharge `₦55,974.36` on her `₦68,000` bill), while keeping Tunde (`₦67,563.75` / 12.5h Band A shortfall) and Chinedu (`₦20,000` vend / `₦13,500` energy / `₦6,500` arrears deduction) 100% faithful to `prd.md:24-28`.
5. **Embed Exact Regulatory Citations in Every Generated Letter:** Cite `Order No. NERC/307/2022` & `Orders No. NERC/2024/004–014` for unmetered overbilling, `Addendum No. NERC/2024/003` & `Directive No. NERC/2026/002` for Band A shortfalls, and `NERC Customer Protection Regulations 2023` (`15 working days` CCU deadline, `Reg 29(3)` debt-transfer ban, `3-month` DisCo-fault back-billing cap) — framed cleanly with the mandatory administrative-support disclaimer (`prd.md:156`).
6. **Lock Down Zura Hack Compliance Early:** Connect Discord via the official event page `Connect Discord` button before Sunday, credit all AI tools/APIs/open-source packages in the submission write-up, keep the GitHub repo public, and record a punchy `<= 115s` demo video for X with `#zurahack` and `@zura_hack`.

---

## Implications per role

### Role 1 (Platform & Domain Core)
- **Tariff & Cap Seed Data (`src/lib/domain/tariffs.ts`, `src/lib/domain/feeders.ts`):** Encode the exact ex-VAT MYTO 2024–2026 table for `AEDC`, `IE`, and `EKEDC` (Lifeline `R1 = ₦4.00` + Bands A–E for `Non-MD`, `MD1`, `MD2`) plus the 30 verified real NERC feeders and monthly kWh caps from Section 3.2. Support `"OTHER"` DisCo + manual `tariffOverrideExVat` and `capOverrideKwh` for all 11 Nigerian DisCos and divergent states (e.g., Enugu `₦160.40/kWh`).
- **Deterministic Calculators (`src/lib/domain/audit.ts`):** Implement pure integer-kobo / fixed-precision functions with zero LLM involvement:
  1. `auditEstimatedBill`: separates `netArrears` from `currentCharge + VAT(7.5%)`, compares against `feederCapKwh × tariffExVat × 1.075`, and returns step-by-step arithmetic + optional appliance-load sanity range.
  2. `unpackPrepaidReceipt`: computes `impliedEnergyCost = unitsKwh × tariffExVat`, `expectedVat = impliedEnergyCost × 0.075`, `hiddenDeduction = amountPaid - (impliedEnergyCost + expectedVat)`, `lostUnitsKwh`, and detects **Tariff Band Misclassification** when `debtDeducted === 0` and implied rate deviates `> 5%` from feeder band rate.
  3. `evaluateBandASupply`: checks `avgHours < 20`, flags 2-day public-notice obligation, triggers **Band Downgrade Eligibility** at `>= 7 consecutive days < 20h` (mapping actual avg hours to target Band B/C/D/E and calculating per-kWh savings), and calculates the **20% Shortfall Compensation Credit** estimate (`Directive No. NERC/2026/002`) when `< 18h` average (plus `Addendum NERC/2024/003` notice for `18–20h`).
- **Dual-Jurisdiction Router (`src/lib/domain/jurisdiction.ts`):** Map all 36 states + FCT Abuja: the **17 transitioned states** return `jurisdictionType: 'STATE_SERC'` with exact commission name, acronym, and contact (highlighting `LASERC` for Lagos, `OGSERC` for Ogun, `KERC`/`NSERC`/`NASERC` for AEDC's non-FCT states, and Akwa Ibom's Feb 17, 2027 transition note); the **19 federal states + FCT Abuja** return `jurisdictionType: 'FEDERAL_NERC'` with the exact NERC Forum Office address, phone, and email (e.g., `abujaforum@nerc.gov.ng`).
- **Sample Personas (`src/lib/domain/samples.ts`):** Hardcode the reconciled Tunde, Amina, and Chinedu datasets from Section 7.3 and assert every single Naira/kWh output in the Vitest TDD suite.

### Role 2 (AI Vision, Voice & API)
- **Vision OCR Zod Schema (`src/lib/ai/bill-schema.ts`):** Extract exact Nigerian bill & STS receipt fields: `documentType ('ESTIMATED_BILL' | 'POSTPAID_METERED' | 'PREPAID_RECEIPT')`, `disco ('AEDC' | 'IE' | 'EKEDC' | 'OTHER')`, `accountNumber`, `meterNumber` (11 or 13 digits), `feederName`, `businessUnit`, `tariffClassRaw` (`A-Non MD`, `NMD-A`, `R2S`, `C1S`, etc.), `serviceBand ('A'|'B'|'C'|'D'|'E'|'R1')`, `billingMonth`, `billedUnitsKwh`, `tariffRateExVat`, `currentChargeNaira`, `vatNaira`, `arrearsOrDebtDeductedNaira`, `totalAmountPaidOrDueNaira`, `stsToken20Digit` (ignoring `KCT1`/`KCT2` rollover tokens), plus per-field `confidence ('high'|'medium'|'low')`.
- **Voice Script Grounding (`src/lib/voice/`):** Pass **only** Role 1's deterministic calculation output into the 5-language explainer prompt (English, Nigerian Pidgin, Yoruba, Hausa, Igbo) so spoken Naira figures, kWh caps, and Stage 1/2 regulator names (`LASERC`, `NERC Abuja Forum`, `15 working days`) are 100% exact and never hallucinated.
- **Official PDF Pack (`src/lib/pdf/`):** Populate Stage 1 letters with verified DisCo CCU emails/addresses (`customercare@abujaelectricity.com`, `customercare@ikejaelectric.com`, `customercare@ekedp.com`), Stage 2 letters with exact `SERC` or `NERC Forum` recipients + user's Stage 1 ticket number/date + exact order citations (`NERC/307/2022`, `NERC/2026/002`, `CPR 2023 Reg 29(3)`), itemized math table, embedded bill image, and mandatory administrative-support disclaimer.

### Role 3 (Frontend & Experience)
- **1-Tap Sample Cards (Flow 1):** Display authentic Nigerian visual previews for **Tunde (Ikeja Electric · Lagos · Band A Shortfall)**, **Amina (AEDC · Lugbe, Abuja · Unmetered Overbilling)**, and **Chinedu (AEDC · Gwarinpa, Abuja · Prepaid 32.5% Debt Deduction)** with clear state badges showing `LASERC` vs. `NERC Abuja Forum` routing.
- **Editable Review & Override UX (Flow 2):** Show `Ex-VAT Rate (₦/kWh)` + `+ 7.5% VAT` clearly on the review card with an inline *"Edit tariff rate (e.g., for state orders like Enugu ₦160.40)"* control and an optional unmetered appliance checklist (clippers, standing fans, LED bulbs, fridge, TV, AC) that visually contrasts estimated usage against the billed units and NERC cap.
- **Band A Supply Scorecard (Flow 3):** Clearly render the **20h target line**, **18h special-compensation threshold**, **7-day consecutive downgrade counter**, visible *"Sample Baseline Data"* vs. *"Community-Corroborated (3+ reports)"* badges, and explicit copy noting that compensation credits cannot legally be used to offset old debt.
- **Escalation Stepper & `mailto:` Launcher (Flow 4):** Ask *"Have you reported to your DisCo CCU and waited 15 working days?"*, dynamically display the resolved **State Regulator (17 states)** or **Federal NERC Forum Office (19 states + FCT)** badge, and wire `mailto:` with the verified CCU or regulator email address, pre-filled subject, and structured body.

### Role 4 (QA, Security & Release)
- **Domain & Math Verification:** Add E2E Playwright assertions verifying that all 3 sample cases produce exact kobo-reconciled verdicts (`Tunde -> RED / LASERC`, `Amina -> RED / ₦55,974.36 overcharge / NERC Abuja Forum`, `Chinedu -> AMBER / ₦6,500.00 deduction / Reg 29(3) / NERC Abuja Forum`) and that editing the tariff override immediately recalculates Naira totals deterministically.
- **Privacy & Compliance Audit:** Confirm zero persistence of uploaded bill photos (which contain customer names, home addresses, and meter numbers) and verify the administrative-support disclaimer renders on both audit screens and downloaded PDF packs.
- **Hackathon Submission Gate Checklist:** Verify before **Sun, 20 Dec 2026, 11:59 pm WAT**: (1) Discord connected via official event-page `Connect Discord` button (`Builder` role active); (2) GitHub repo public with AI tools/APIs credited in `README.md` and submission write-up; (3) live Vercel URL responding 200 on mobile & desktop; (4) `<= 2 min` X demo video posted publicly with `#zurahack` and `@zura_hack` and pasted into the Zura workspace.

---

## Assumptions and open questions

1. **Exact Per-kWh Figures Inside Scanned December 2026 NERC MYTO PDFs:** The December 2026 Supplementary Orders (`AEDC_HOLDCO_YSS_December_2026_122.pdf`, `EKEDP_HOLDCO_YSS_December_2026_125.pdf`, `IE_HOLDCO_YSS_December_2026_127.pdf`) are scanned image PDFs whose tariff tables were not machine-extractable via `pdftotext` (only the FX index text `₦1,377.72` and Section 20–21 Band A compensation & `1st December 2026` effective date extracted cleanly). Our Band A (`₦209.50/kWh`) and Bands B–E rates are verified against EKEDC's live tariff page (`ekedp.com/tariff-plans`) and NERC 2024–2025 MYTO orders; minor monthly pass-through variations (e.g., ±₦1–₦5/kWh) are cleanly mitigated by the user-editable tariff override.
2. **Latest 2026 Monthly Energy Cap PDFs:** The machine-readable feeder cap PDFs extracted directly from `nerc.gov.ng` are from the **April 2024** `Order No/NERC/307/2022` publication (March 2024 energy consumed). Because NERC updates feeder caps monthly based on metered neighbor usage, our UI must label pre-loaded caps as *"NERC Published Cap Baseline (Order NERC/307/2022) — Edit to match current month's schedule"*.
3. **Individual Email Addresses for All 17 State Electricity Regulatory Commissions:** Direct consumer-affairs email is verified for **Lagos (`LASERC`: `consumeraffairs@laserc.com.ng`, `info@laserc.com.ng`)**. For the other 16 transitioned states (`EERC`, `EERB`, `OSERC`, `ISERC`, `OYSERC`, `ESERC`, `KERC`, `OGSERC`, `NSERC`, `PSERC`, `ASERA`, `ASERC`, `NASERC`, `BYERA`, `GOSERC`, `AKSERC`), BandWatch AI should populate verified official commission names, acronyms, and state capitals on the PDF letterhead and provide an editable recipient email field (or copy-to-clipboard / portal link) rather than guessing unverified email addresses.
4. **Possible 18th State Transfer Between Sept–Dec 2026:** NERC's public media archive through December 14, 2026 shows Akwa Ibom (`Order No. NERC/2026/087`, Aug 18, 2026) as the 17th and latest transfer order. If an 18th state receives a transfer order post-hackathon, updating the single `STATE_REGULATORS` map in `src/lib/domain/jurisdiction.ts` handles it immediately.
5. **NERC Exact Text of `Directive No. NERC/2026/002` & `Addendum No. NERC/2024/003`:** While verified across multiple primary Nigerian press reports and explicitly referenced in NERC's December 2026 Supplementary Orders, the standalone PDF for `Directive No. NERC/2026/002` was not indexed under NERC's WordPress search; accordingly, our 20% credit estimate is framed transparently as *"modeled on NERC's 20% shortfall compensation precedent (Directive No. NERC/2026/002), subject to active state/federal order verification"* (`prd.md:93-95`).

---

## Sources

1. **Zura Hack: Beta Edition Event Page** — `https://www.zura.com.ng/hackathon/beta-edition` (read 2026-12-18)
2. **Zura Hack: Tracks, Prizes, Judging & Submission Checklist** — `https://www.zura.com.ng/tracks` (read 2026-12-18)
3. **Zura Hack: Sponsors & Partners** — `https://www.zura.com.ng/sponsors` (read 2026-12-18)
4. **NERC September & October 2026 Metering Status Factsheet** — `https://nerc.gov.ng/media/nerc-publishes-september-october-2026-metering-factsheet/` (published Nov 26, 2026; read 2026-12-18)
5. **NERC December 2026 Supplementary Order — AEDC** — `https://nerc.gov.ng/wp-content/uploads/2026/12/AEDC_HOLDCO_YSS_December_2026_122.pdf` (effective Dec 1, 2026; read 2026-12-18)
6. **NERC December 2026 Supplementary Order — EKEDP** — `https://nerc.gov.ng/wp-content/uploads/2026/12/EKEDP_HOLDCO_YSS_December_2026_125.pdf` (effective Dec 1, 2026; read 2026-12-18)
7. **NERC December 2026 Supplementary Order — Ikeja Electric (IE)** — `https://nerc.gov.ng/wp-content/uploads/2026/12/IE_HOLDCO_YSS_December_2026_127.pdf` (effective Dec 1, 2026; read 2026-12-18)
8. **Eko Electricity Distribution Plc (EKEDC) Official Tariff Plans** — `https://ekedp.com/tariff-plans` (read 2026-12-18)
9. **NERC Monthly Energy Cap Schedule — AEDC (`Order No/NERC/307/2022`)** — `https://nerc.gov.ng/wp-content/uploads/2024/04/Abuja-Electricity-Distribution-Company-Plc.-Monthly-Energy-Cap.-April-2024.pdf` (read 2026-12-18)
10. **NERC Monthly Energy Cap Schedule — Ikeja Electric (`Order No/NERC/307/2022`)** — `https://nerc.gov.ng/wp-content/uploads/2024/04/Ikeja-Electricity-Distribution-Company-plc.-Monthly-Energy-Cap-April-2024.pdf` (read 2026-12-18)
11. **NERC Monthly Energy Cap Schedule — Eko Electric (`Order No/NERC/307/2022`)** — `https://nerc.gov.ng/wp-content/uploads/2024/04/Eko-Electricity-Distribution-Company-plc.-Monthly-Energy-Cap-April-2024.pdf` (read 2026-12-18)
12. **NERC Sanctions 11 DisCos (₦10.5B) for Estimated Cap Non-Compliance (`Orders No. NERC/2024/004–014`)** — `https://nerc.gov.ng/media/nerc-sanctions-eleven-11-discos-over-non-compliance-with-capping-of-estimated-bills-for-unmetered-customers/` (read 2026-12-18)
13. **NERC Customer Protection Regulations 2023 (Official PDF)** — `https://nerc.gov.ng/wp-content/uploads/2023/04/Customer%20Protection%20Regulations%202023_web.pdf` (read 2026-12-18)
14. **NERC Complaints and Redress Procedure FAQ (15 Working Days & Escalation)** — `https://nerc.gov.ng/faq/complaints-and-redress-procedure/` (read 2026-12-18)
15. **NERC Official Forum Offices Directory** — `https://nerc.gov.ng/forum-offices/` and `https://nerc.gov.ng/forum-offices/page/2/` (read 2026-12-18)
16. **NERC Institutional Roles Under the Electricity Act 2023** — `https://nerc.gov.ng/need-help/services/who-does-what-under-the-electricity-act-2023/` (published Apr 30, 2026; read 2026-12-18)
17. **NERC State Transfer Orders (Primary Archive, 2024–2026):**
    - Enugu (`EERC`): `https://nerc.gov.ng/media/order-of-transfer-of-regulatory-oversight-of-the-electricity-market-in-enugu-state-from-nerc-to-eerc/` (read 2026-12-18)
    - Ekiti (`EERB`): `https://nerc.gov.ng/wp-content/uploads/2024/12/Order-Ekiti-State-Electricity-Bureau-BEDC.pdf` (read 2026-12-18)
    - Imo (`ISERC`): `https://nerc.gov.ng/media/order-on-transfer-of-regulatory-oversight-to-imo-state-electricity-regulatory-commission/` (read 2026-12-18)
    - Oyo (`OSERC`): `https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-oyo-state-to-oserc/` (read 2026-12-18)
    - Edo (`ESERC`): `https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-edo-state-to-eserc/` (read 2026-12-18)
    - Kogi (`KERC`/`KSERC`): `https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-kogi-state-to-kserc/` (read 2026-12-18)
    - Lagos (`LASERC`): `https://nerc.gov.ng/media/lagos-transition-order-for-ekedp/` and `https://nerc.gov.ng/media/transition-order-for-ikeja-electric/` (read 2026-12-18)
    - Ogun (`OGSERC`/`OGERC`): `https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-ogun-state-to-ogerc-ie/` and `-ekedp/` (read 2026-12-18)
    - Niger (`NSERC`): `https://nerc.gov.ng/media/transfer-of-regulatory-oversight-from-nerc-to-nserc-aedc/` (read 2026-12-18)
    - Plateau (`PSERC`): `https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-plateau-state-to-pserc/` (read 2026-12-18)
    - Abia (`ASERA`): `https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-abia-state-to-asera/` (read 2026-12-18)
    - Anambra (`ASERC`): `https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-to-the-anambra-state-electricity-regulatory-commission-aserc/` (read 2026-12-18)
    - Nasarawa (`NASERC`): `https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-nasarawa-state-to-naserc/` (read 2026-12-18)
    - Bayelsa (`BYERA`): `https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-bayelsa-state-to-byera/` (read 2026-12-18)
    - Gombe (`GOSERC`): `https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-gombe-state-to-goserc/` (read 2026-12-18)
    - Akwa Ibom (`AKSERC`, 17th state, `NERC/2026/087`): `https://nerc.gov.ng/media/transfer-order-of-regulatory-oversight-to-akwa-ibom-state-electricity-regulatory-commission-akserc/` (read 2026-12-18)
18. **Lagos State Electricity Regulatory Commission (LASERC)** — `https://www.laserc.com.ng/` (read 2026-12-18)
19. **Abuja Electricity Distribution Plc (AEDC) Official Contacts & Rapid Response** — `https://www.abujaelectricity.com/contact-us/` (read 2026-12-18)
20. **Ikeja Electric Official Complaint Form & Self-Service Portal** — `https://ikejaelectric.com/customer-complaint-form/` and `https://eservices.ikejaelectric.com/` (read 2026-12-18)
21. **Eko Electricity Distribution Plc (EKEDC) Complaints & Feeder Info** — `https://ekedp.com/make-complaints` and `https://feederinfo.ekedp.com` (read 2026-12-18)
22. **Repository Inputs** — `prd.md:1-167` and `docs/research/00-brief.md:1-104` (read 2026-12-18)
