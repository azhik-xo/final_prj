# GlucoGuard — Task Tracking Matrix

**Project Title:** AI-Powered Continuous Glucose Monitoring & Intelligent Emergency Response System  
**Lead Architect & QA Supervisor:** Supervisor AI  
**Authoritative Source Plan:** `docs/GlucoGuard_Implementation_Plan.md`  

---

## 1. Task Management Workflow & Status Definitions

- **`BACKLOG`**: Task defined and scoped, but blocked by prerequisites or future scheduling.
- **`READY`**: All dependencies met, acceptance criteria defined; ready for Developer AI to implement.
- **`IN_PROGRESS`**: Active development underway by Developer AI.
- **`IN_REVIEW`**: Implementation complete, verified locally by Developer AI, awaiting Supervisor AI formal review.
- **`CHANGES_REQUESTED`**: Supervisor AI identified defects, missing acceptance criteria, or architectural deviations.
- **`APPROVED`**: Formally reviewed, code verified against files and test executions by Supervisor AI.
- **`BLOCKED`**: Progress halted due to external dependency, environment failure, or missing specification.

---

## 2. Master Task List

| Task ID | Module | Title | Dependencies | Status | Assignee |
|---|---|---|---|---|---|
| **`TASK-INT-01`** | **M2+M3** | Real-Time E2E Pipeline: MongoDB, Socket.IO Gateway & Interactive Next.js Dashboard | `TASK-M1-01` | **APPROVED** | Developer AI |
| **`TASK-M4-FULL`** | **M4** | AI Intelligence Engine: Trend Analytics, Short-Term Forecasting (15/30/45m) & Anomaly Detection | `TASK-INT-01` | **APPROVED** | Developer AI |
| **`TASK-M3-SENIOR`** | **M3** | Senior & Accessibility Mode: Simplified Elder View, Giant Typography, Plain Language Guidance & Voice Readout | `TASK-INT-01` | **APPROVED** | Developer AI |
| **`TASK-M3-VOICE-TA`** | **M3** | Senior Voice Localization: Optional Tamil Voice Readout (தமிழ் குரல்) & Bilingual TTS Engine | `TASK-M3-SENIOR` | **APPROVED** | Developer AI |
| **`TASK-M3-VOICE-FIX`** | **M3** | Resilient Multi-Tier Tamil TTS Engine: Asynchronous Voice Hydration & Phonetic Fallback | `TASK-M3-VOICE-TA` | **APPROVED** | Developer AI |
| **`TASK-M5-FULL`** | **M5** | AI Diet Planner: Macronutrient Logging, Glycemic Impact Prediction & Nutritional Swaps | `TASK-M4-FULL` | **APPROVED** | Developer AI |
| **`TASK-M6-FULL`** | **M6** | AI Workout Planner: Activity Logging, Glycemic Safety Interlocks & Drawdown Engine | `TASK-M5-FULL` | **APPROVED** | Developer AI |
| **`TASK-M7-FULL`** | **M7** | Emergency Response Engine: Critical Threshold Alerting, Multi-Stage Escalation & Simulated SOS Dispatch | `TASK-M6-FULL` | **APPROVED** | Developer AI |
| **`TASK-M8-FULL`** | **M8** | Caregiver and Doctor Portal: Multi-Role Oversight, Patient Roster & Ambulatory Glucose Profile (AGP) Report | `TASK-M7-FULL` | **APPROVED** | Developer AI |
| **`TASK-E2E-01`** | **E2E** | Full System Integration, Verification & Multi-Module End-to-End Demonstration Protocol | `TASK-M8-FULL` | **APPROVED** | Developer AI |
| **`TASK-M0-01`** | **M0** | Monorepo Workspace Initialization & Tooling Setup | None | **APPROVED** | Developer AI |
| **`TASK-M0-02`** | **M0** | Base Docker & Environment Orchestration Setup | `TASK-M0-01` | **BACKLOG** | Developer AI |
| **`TASK-M1-01`** | **M1** | Virtual CGM Simulator Engine with 6 Personas & Event Injection | None | **APPROVED** | Developer AI |
| **`TASK-M1-02`** | **M1** | 6 Simulation Scenarios & Historical Seed Generator | `TASK-M1-01` | **BACKLOG** | Developer AI |
| **`TASK-M1-03`** | **M1** | Virtual CGM HTTP Client & Transmission Controls | `TASK-M1-02`, `TASK-M2-01` | **BACKLOG** | Developer AI |
| **`TASK-M2-01`** | **M2** | Express Ingestion API & Payload Validation | `TASK-M0-01` | **BACKLOG** | Developer AI |
| **`TASK-M2-02`** | **M2** | MongoDB Mongoose Schemas & Time-Series Persistence | `TASK-M2-01` | **BACKLOG** | Developer AI |
| **`TASK-M2-03`** | **M2** | Socket.IO Real-time Gateway & Event Dispatcher | `TASK-M2-02` | **BACKLOG** | Developer AI |
| **`TASK-M3-01`** | **M3** | Next.js Dashboard Foundation & Real-Time Socket Client | `TASK-M0-01`, `TASK-M2-03` | **BACKLOG** | Developer AI |
| **`TASK-M3-02`** | **M3** | Recharts Glucose Stream, Trend Arrows & TIR Gauges | `TASK-M3-01` | **BACKLOG** | Developer AI |
| **`TASK-M3-03`** | **M3** | Interactive Simulator Control Panel & Scenario Switcher | `TASK-M3-02`, `TASK-M1-03` | **BACKLOG** | Developer AI |
| **`TASK-M4-01`** | **M4** | FastAPI Service Foundation & Data Preprocessing Pipeline | `TASK-M0-01` | **BACKLOG** | Developer AI |
| **`TASK-M4-02`** | **M4** | Rate of Change & Glucose Trend Classifier | `TASK-M4-01` | **BACKLOG** | Developer AI |
| **`TASK-M4-03`** | **M4** | Short-Term Forecasting Baseline Model (15/30/45 min) | `TASK-M4-02` | **BACKLOG** | Developer AI |
| **`TASK-M4-04`** | **M4** | Isolation Forest Anomaly Detection Engine | `TASK-M4-03` | **BACKLOG** | Developer AI |
| **`TASK-M5-01`** | **M5** | Meal Logging Data Model & Macronutrient Database | `TASK-M2-02` | **BACKLOG** | Developer AI |
| **`TASK-M5-02`** | **M5** | AI Diet Recommendation & Post-Prandial Analyzer | `TASK-M5-01`, `TASK-M4-02` | **BACKLOG** | Developer AI |
| **`TASK-M6-01`** | **M6** | Activity Logging & Exercise Tracking Model | `TASK-M2-02` | **BACKLOG** | Developer AI |
| **`TASK-M6-02`** | **M6** | AI Workout Planner with Hypo/Hyper Safety Lockouts | `TASK-M6-01`, `TASK-M4-02` | **BACKLOG** | Developer AI |
| **`TASK-M7-01`** | **M7** | Critical Glycemic Event & Rapid Drop Detection Rule Engine | `TASK-M2-02` | **BACKLOG** | Developer AI |
| **`TASK-M7-02`** | **M7** | Two-Tier Patient Acknowledgment Countdown Workflow | `TASK-M7-01`, `TASK-M3-01` | **BACKLOG** | Developer AI |
| **`TASK-M7-03`** | **M7** | Caregiver Push Notification & Simulated SOS Dispatch | `TASK-M7-02` | **BACKLOG** | Developer AI |
| **`TASK-M8-01`** | **M8** | Role-Based Access Control (Patient, Caregiver, Doctor) | `TASK-M2-02` | **APPROVED** | Developer AI |
| **`TASK-M7-03-MAP`** | **M7** | Interactive Simulated SOS Dispatch Map UI & Live Route Tracker | `TASK-M7-FULL` | **APPROVED** | Developer AI |
| **`TASK-M3-HORIZON`** | **M3** | Dashboard Multi-Horizon Switcher (1h/3h/6h/24h) & Telemetry Gap Buffering | `TASK-INT-01` | **APPROVED** | Developer AI |
| **`TASK-UI-PHASE1`** | **M3** | Visual-First UI Overhaul Phase 1: Left Sidebar App Shell, Arc Gauge, TIR Donut Ring & Hero Chart | `TASK-M3-HORIZON` | **APPROVED** | Developer AI |
| **`TASK-UI-CHART-FIX`** | **M3** | Fix Recharts Blank Graph Collapse Inside Flexbox Containers (GlucoseChart + Simulator Lab) | `TASK-UI-PHASE1` | **APPROVED** | Developer AI |
| **`TASK-UI-PHASE2`** | **M3+M5+M6** | Dashboard Card Craft Polish & Visual-First Diet and Workout Planners | `TASK-UI-CHART-FIX` | **APPROVED** | Developer AI |
| **`TASK-PATIENT-ROSTER`** | **M1+M2+M3+M8** | Unified 6-Patient Simulation Selector, Single-Patient Dashboard Sync & All-6 Caregiver Roster | `TASK-UI-PHASE2` | **APPROVED** | Developer AI |
| **`TASK-CAREGIVER-UPDATE`** | **M3+M7+M8** | Assign Abdul Ashik (+91 9600593690) as Primary Caregiver Across All 6 Patients, Auth, Senior View & Emergency Hub | `TASK-PATIENT-ROSTER` | **IN_REVIEW** | Developer AI |
| **`TASK-M8-02`** | **M8** | Caregiver Patient Roster & Live Status Oversight | `TASK-M8-01`, `TASK-M7-03` | **BACKLOG** | Developer AI |
| **`TASK-M8-03`** | **M8** | Doctor Clinical AGP Report & Historical Notes Portal | `TASK-M8-01`, `TASK-M3-02` | **BACKLOG** | Developer AI |
| **`TASK-M9-01`** | **M9** | End-to-End Simulation Testing & Security Audit | All previous | **BACKLOG** | Developer AI |

---

## 3. Detailed Specifications for Active & Priority Tasks

### `TASK-M3-SENIOR`: Senior & Accessibility Mode: Simplified Elder View, Giant Typography, Plain Language Guidance & Voice Readout
- **Module:** M3 (Real-Time Patient Dashboard)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-INT-01`, `TASK-M4-FULL`
- **Architectural Reference:** `ADR-008`
- **Description:**  
  Develop a dedicated, high-contrast, elder-friendly accessibility interface for the Patient Dashboard:
  1. **Mode Switcher in Patient Dashboard (`apps/web/src/app/page.js`):**
     - Add a clean header toggle: "Clinical View" vs "Senior Care View".
     - Persist choice in browser `localStorage` (default to active mode or senior mode when toggled).
  2. **Dedicated Component `apps/web/src/components/SeniorGlucoseView.jsx`:**
     - **Gigantic Sugar Metric:** Bold 72px–80px glucose number with high-contrast text and colored halo.
     - **Clear Plain-Language Status:**
       * $<70$ mg/dL: Crimson red alert: *"LOW SUGAR WARNING — HAVE JUICE OR SWEETS NOW"*
       * $70–180$ mg/dL: Emerald green: *"YOUR SUGAR IS HEALTHY & SAFE"*
       * $>180$ mg/dL: Amber alert: *"HIGH SUGAR ALERT — DRINK WATER & REST"*
     - **Visual Traffic Light Gauge Bar:** 3-segment horizontal bar (Low, Safe Target, High) with an intuitive position marker for visual clarity without complex graph axes.
     - **Plain-Language Trend Indicator:**
       * Replacing derivative rate numbers with human sentences: *"Sugar is calm and steady"*, *"Sugar dropping quickly"*, or *"Sugar rising after food"*.
     - **Web Speech Audio Readout (Text-to-Speech):**
       * One-touch button with `Volume2` icon (*"Listen to Sugar Status"*).
       * Utilizes native `window.speechSynthesis` to speak: *"Your current glucose is 125 milligrams per deciliter. Your sugar is in the healthy safe zone and currently steady."*
     - **Actionable Guidance Card ("What Should I Do Right Now?"):**
       * 3 clear, numbered steps tailored to current status (e.g. hydrate, rest, 15g fast-acting carbs if low).
     - **Simplified AI Forecast Summary:**
       * Translates complex multi-horizon curves into clear conversational guidance (e.g. *"AI Forecast: Sugar projected to stay safe around 130 mg/dL over the next 30 minutes"*).
     - **One-Touch Caregiver SOS / Help Card:**
       * Caregiver contact card: *"Primary Contact: Sarah (Daughter) · Call +91 98765 43210"* with quick call action.
  3. **Strict Non-Emoji Rule:**
     - Use ONLY Lucide React icons (`Volume2`, `VolumeX`, `Phone`, `ShieldCheck`, `AlertCircle`, `CheckCircle2`, `ArrowUp`, `ArrowDown`, `Minus`, `Heart`, `Info`, `SlidersHorizontal`, `Eye`).
  4. **Verification & Tests:**
     - Add unit tests in `apps/web/tests/page.test.js` or `tests/seniorView.test.js` verifying senior view toggle, speech synthesis trigger fallback, and plain-language interpretations.
- **Acceptance Criteria:**
  1. Toggle smoothly switches between Clinical View and Senior View without full page reload.
  2. Senior View displays giant typography (minimum 64px for glucose value).
  3. Plain-language status and action checklist reflect real-time glucose values correctly.
  4. Voice readout triggers `speechSynthesis.speak` with correct clinical message.
  5. Zero emojis in source code.
  6. All Jest frontend tests and Next.js production builds pass.

### `TASK-M3-VOICE-TA`: Senior Voice Localization: Optional Tamil Voice Readout (தமிழ் குரல்) & Bilingual TTS Engine
- **Module:** M3 (Real-Time Patient Dashboard)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-M3-SENIOR`
- **Architectural Reference:** `ADR-008`
- **Description:**  
  Add optional Tamil audio voice readout (தமிழ் குரல்) to `SeniorGlucoseView.jsx` to make the continuous glucose monitoring accessible to elderly Tamil-speaking patients:
  1. **Bilingual Voice Switcher in Senior View:**
     - Add language switcher toggle: **"English"** vs **"தமிழ்" (Tamil)** with Lucide `Languages` icon.
     - Persist voice language selection in `localStorage` (`glucoguard_voice_lang: 'en' | 'ta'`).
  2. **Authentic Spoken Tamil Clinical Narration:**
     - Map glucose status to clear, natural, respectful spoken Tamil:
       * **Safe (70–180 mg/dL):** *"உங்கள் சர்க்கரை அளவு {val}. இது சரியான மற்றும் ஆரோக்கியமான பாதுகாப்பான அளவில் உள்ளது. சர்க்கரை அளவு சீராக உள்ளது. ஒரு டம்ளர் நல்ல தண்ணீர் குடிக்கவும்."*
       * **Low (<70 mg/dL):** *"எச்சரிக்கை! உங்கள் சர்க்கரை அளவு குறைவாக உள்ளது ({val}). உடனே அரை டம்ளர் பழச்சாறு அல்லது இனிப்பு சாக்லேட் சாப்பிடவும். அமைதியாக உட்காருங்கள், படிக்கட்டுகளில் ஏற வேண்டாம்."*
       * **Very Low (<54 mg/dL):** *"அவசர எச்சரிக்கை! சர்க்கரை அளவு அபாயகரமான மிகக் குறைவாக உள்ளது ({val}). உடனே இனிப்பு குடிக்கவும், குடும்பத்தினரை அழைக்கவும்."*
       * **High (>180 mg/dL):** *"கவனிக்கவும்! சர்க்கரை அளவு அதிகமாக உள்ளது ({val}). ஒன்று அல்லது இரண்டு டம்ளர் தண்ணீர் குடிக்கவும். இனிப்பு உணவுகளை தவிர்க்கவும், அமைதியாக ஓய்வெடுக்கவும்."*
       * **Very High (>250 mg/dL):** *"எச்சரிக்கை! சர்க்கரை அளவு மிக அதிகமாக உள்ளது ({val}). நிறைய தண்ணீர் குடித்து ஓய்வெடுக்கவும், குடும்பத்தினருக்கு தெரிவிக்கவும்."*
     - Map trend directions to natural Tamil:
       * Dropping fast: *"சர்க்கரை அளவு வேகமாக குறைகிறது."*
       * Dropping slow: *"சர்க்கரை அளவு மெதுவாக குறைகிறது."*
       * Steady: *"சர்க்கரை அளவு சீராக உள்ளது."*
       * Rising slow: *"சர்க்கரை அளவு மெதுவாக உயர்கிறது."*
       * Rising fast: *"சர்க்கரை அளவு வேகமாக உயர்கிறது."*
  3. **TTS Audio Synthesis Engine:**
     - When `voiceLang === 'ta'`:
       * Set `utterance.lang = 'ta-IN'` (or `ta_IN` / `ta`).
       * Search `window.speechSynthesis.getVoices()` for available Tamil voices (e.g. Google தமிழ், Microsoft Valluvar) and set `utterance.voice` if found.
       * Set senior-friendly speaking pace (`utterance.rate = 0.85`).
     - Button label dynamically updates:
       * English: *"Listen to Sugar Status (Voice Readout)"*
       * Tamil: *"சர்க்கரை அளவை தமிழில் கேட்க (Voice Readout)"*
  4. **Strict Rules:**
     - Zero emojis in UI or source code (use Lucide library icons: `Languages`, `Volume2`, `VolumeX`).
  5. **Verification & Tests:**
     - Update unit tests in `apps/web/tests/seniorView.test.js` to test Tamil voice toggle, `ta-IN` language setting, and Tamil utterance text.
- **Acceptance Criteria:**
  1. Language switcher toggles cleanly between English and Tamil.
  2. Selecting Tamil sets `SpeechSynthesisUtterance.lang = 'ta-IN'` and generates the correct Tamil narration text.
  3. Spoken Tamil phrases are grammatically natural, respectful, and clinically safe.
  4. All Jest frontend tests pass and Next.js builds with exit code 0.

### `TASK-M3-VOICE-FIX`: Resilient Multi-Tier Tamil TTS Engine: Asynchronous Voice Hydration & Phonetic Fallback
- **Module:** M3 (Real-Time Patient Dashboard)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-M3-VOICE-TA`
- **Architectural Reference:** `ADR-008`
- **Description:**  
  Resolve the failure where Tamil voice is silent on client browsers (especially Windows / Chromium without native Tamil TTS voices installed):
  1. **Root Cause Analysis:**
     - `window.speechSynthesis.getVoices()` is asynchronous and returns `[]` on initial render in Chromium.
     - Windows standard installations do not bundle Tamil TTS voices (`ta-IN`) by default. Default English voices fail or produce silence when reading Tamil Unicode characters.
  2. **Multi-Tier Voice Synthesis Solution:**
     - **Tier 1 (Asynchronous Voice Hydration):** Listen to `speechSynthesis.onvoiceschanged` and populate available voices in state. Search for native Tamil voices (`ta-IN`, `ta`, `Tamil`, `தமிழ்`, `Google தமிழ்`, `Microsoft Valluvar`).
     - **Tier 2 (Native Voice Synthesis):** If a native Tamil voice is detected, bind `utterance.voice` to that voice and synthesize native Tamil Unicode text (`உங்கள் சர்க்கரை அளவு {val}...`).
     - **Tier 3 (Phonetic Spoken Tamil Fallback):** If NO native Tamil voice exists in the user's browser/OS, seamlessly synthesize **Phonetic Spoken Tamil (Tanglish)** using the platform's default voice:
       * Safe: *"Ungal sugar alavu {val}. Idhu sariyaana safe zone-il ulladhu. Sugar calm and steady-aaga ulladhu. Oru glass thanneer kudiyungal."*
       * Low: *"Warning! Ungal sugar alavu kuraivaaga ulladhu ({val}). Udanae fruit juice alladhu sweet saappidavum. Amaithiyaaga utkaarungal."*
       * High: *"Kavanikkavum! Ungal sugar alavu adhiga-maaga ulladhu ({val}). Rendu glass thanneer kudiyungal. Sweets thavirkkavum, nandraaga rest edukkavum."*
       * Enables 100% of Windows/Mac/Linux/Android devices to speak fluent, understandable Tamil without requiring manual OS language pack installations.
     - **Tier 4 (Automatic Error Fallback):** On `utterance.onerror`, catch `language-unavailable` or speech errors and instantly retry with the phonetic fallback.
     - **Tier 5 (Chrome Audio State Recovery):** Call `window.speechSynthesis.cancel()` and `window.speechSynthesis.resume()` before speak to resolve Chrome's audio suspension deadlock.
  3. **UI Enhancements:**
     - Display a subtle status indicator below the voice button: e.g. *"Tamil Voice: Active"* (or identifying Native vs Phonetic mode).
     - Strictly zero emojis in source code or UI.
  4. **Verification & Tests:**
     - Add unit tests verifying both native Tamil utterance path and phonetic Tamil fallback path when no native voice is present.
     - Ensure all 17+ Jest tests pass and Next.js builds clean.
- **Acceptance Criteria:**
  1. Voice readout plays audibly in Tamil even when the OS does not have a native Tamil TTS voice package installed.
  2. If native Tamil voice exists, native script is used; otherwise phonetic spoken Tamil is used.
  3. `speechSynthesis.onvoiceschanged` is properly listened to and cached.
  4. Chrome audio suspension is prevented with `resume()`.
  5. All tests pass with zero regressions.

### `TASK-M5-FULL`: AI Diet Planner: Macronutrient Logging, Glycemic Impact Prediction & Nutritional Swaps
- **Module:** M5 (AI Diet Planner)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-M4-FULL`
- **Architectural Reference:** `ADR-007`, `ADR-009`
- **Description:**  
  Develop end-to-end nutritional management and meal-impact forecasting across the monorepo:
  1. **FastAPI AI Engine Submodule (`services/ai-engine/models/diet_analyzer.py`):**
     - Reference food database of common diabetic-plate items with macronutrients (Net Carbs, Protein, Fat, Fiber, Glycemic Index category).
     - Deterministic physiological excursion estimator:
       * Estimated peak excursion $\Delta G_{\text{peak}} = (\text{Net Carbs} \times \text{GI Factor}) - (\text{Fiber} \times 0.5) + (\text{Fat/Protein delay factor})$.
       * Estimated peak time: Low GI ($60–75$ min), Med GI ($45–60$ min), High GI ($30–45$ min).
       * Post-meal trajectory projection curve ($0$ to $120$ min).
       * Intelligent low-GI healthy alternatives / swaps generator (e.g. White Rice $\rightarrow$ Quinoa / Brown Rice, Soda $\rightarrow$ Infused Sparkling Water).
     - Endpoints in `services/ai-engine/routes/diet_routes.py`:
       * `POST /api/v1/ai/diet/analyze`: Predicts glycemic spike from meal ingredients.
       * `GET /api/v1/ai/diet/foods`: Returns reference food library with macros.
       * `GET /api/v1/ai/diet/recommendations`: Recommends diabetic-safe swaps and snack ideas.
  2. **Express Backend Endpoints & Persistence (`apps/api`):**
     - Mongoose schema `apps/api/src/models/meal.model.js`:
       * Fields: `userId`, `name`, `mealType` (breakfast/lunch/dinner/snack), `carbs`, `protein`, `fat`, `fiber`, `glycemicIndex`, `calories`, `estimatedSpikeMgDl`, `source` ("simulation"), `timestamp`.
     - Controller & Routes in `apps/api/src/routes/diet.routes.js` mounted at `/api/v1/diet`:
       * `POST /api/v1/diet/meals`: Logs meal, queries AI engine for spike prediction, persists in MongoDB, and emits `cgm:event` with `meal_spike` simulation bridge.
       * `GET /api/v1/diet/meals`: Returns logged meals for patient.
       * `GET /api/v1/diet/recommendations`: Returns AI meal swaps.
  3. **Next.js Web UI (`apps/web/src/app/diet/page.js`):**
     - Top navigation link "Diet Planner" in `apps/web/src/app/layout.js`.
     - Interactive Meal Logger:
       * 1-Click quick presets: (Oatmeal with Almonds, Brown Rice Bowl, Grilled Chicken Salad, Dosa with Sambar, White Bread with Jam, Sweet Soda).
       * Custom meal entry modal/form.
       * Real-time AI Glycemic Excursion Gauge: Displays predicted spike $\Delta G$ (e.g. "+42 mg/dL in 45 min") before eating!
       * Macro distribution breakdown (Carbs, Protein, Fat, Fiber bar meters).
       * Logged Meals Table/Cards with glycemic ratings.
       * Diabetic Meal Swaps Card: shows lower-carb/lower-GI healthy alternatives.
  4. **Strict Rules:**
     - ZERO insulin dosage calculations or titration prescriptions (ADR-007).
     - ZERO emojis in source code or UI (use Lucide React icons: `Utensils`, `Apple`, `Sparkles`, `Plus`, `Clock`, `Flame`, `ShieldAlert`, `CheckCircle2`, `ArrowRight`, `BookOpen`).
     - Non-clinical simulation disclaimer prominent on all responses and views.
  5. **Verification & Tests:**
     - Python unit tests in `services/ai-engine/tests/test_diet_engine.py`.
     - Node integration tests in `apps/api/tests/diet.test.js`.
     - Jest component tests in `apps/web/tests/diet.test.js`.
     - Next.js production build exits code 0.
- **Acceptance Criteria:**
  1. `POST /api/v1/diet/meals` validates input, computes estimated spike, and stores in MongoDB.
  2. AI engine returns predictable, physiologically bounded excursions ($0–150$ mg/dL).
  3. Web UI allows quick preset logging and custom logging with real-time predicted spike preview.
  4. No emojis in code or UI; all unit and integration tests pass across all 3 stacks.

### `TASK-M6-FULL`: AI Workout Planner: Activity Logging, Glycemic Safety Interlocks & Drawdown Engine
- **Module:** M6 (AI Workout Planner)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-M5-FULL`
- **Architectural Reference:** `ADR-007`, `ADR-010`
- **Description:**  
  Develop end-to-end safe physical activity planning and exercise glycemic modeling across the monorepo:
  1. **FastAPI AI Engine Submodule (`services/ai-engine/models/workout_advisor.py`):**
     - Reference physical activity database (Brisk Walking, Running/Jogging, Cycling, Swimming, Resistance/Weights, Yoga) with METs, typical calorie burn rates, and glucose drawdown kinetics.
     - Deterministic Clinical Safety Interlocks:
       * **Hypoglycemia Lockout ($<90$ mg/dL or $dG/dt < -1.5$ mg/dL/min):**
         `status: "locked_hypo"`, physical exertion contraindicated. Advises 15g fast-acting carbs and waiting for glucose to rise $>100$ mg/dL.
       * **Hyperglycemia / Ketosis Warning ($>250$ mg/dL):**
         `status: "caution_hyper"`, strenuous anaerobic workouts locked out. Recommends gentle 15-min walking and hydration.
       * **Safe Activity Window ($90–250$ mg/dL):**
         `status: "safe"`, calculates estimated glucose drawdown $\Delta G_{\text{drawdown}} = -1.0 \times \text{Duration} \times \text{IntensityFactor} \times (\text{MET} / 3.5)$ clamped to $[-120, 0]$ mg/dL, projected post-workout nadir, and 2-hour recovery trajectory.
     - Endpoints in `services/ai-engine/routes/workout_routes.py`:
       * `POST /api/v1/ai/workout/advise`: Evaluates workout safety and computes drawdown.
       * `GET /api/v1/ai/workout/activities`: Returns reference activity library with METs.
       * `GET /api/v1/ai/workout/safety-check`: Rapid safety interlock evaluation for current glucose.
  2. **Express Backend Endpoints & Persistence (`apps/api`):**
     - Mongoose schema `apps/api/src/models/activity.model.js`:
       * Fields: `userId`, `activityType`, `name`, `intensity` (`low`, `moderate`, `high`), `durationMinutes`, `caloriesBurned`, `startGlucose`, `estimatedDrawdownMgDl`, `projectedPostGlucose`, `safetyStatus` (`safe`, `locked_hypo`, `caution_hyper`), `source: "simulation"`, `timestamp`.
     - Controller & Routes in `apps/api/src/routes/activity.routes.js` mounted at `/api/v1/activity`:
       * `POST /api/v1/activity/logs`: Logs workout session, evaluates AI safety interlocks, persists to MongoDB, and bridges to SimulatorEngine: if simulator is running, triggers simulated `exercise` drawdown event!
       * `GET /api/v1/activity/logs`: Returns historical workout sessions.
       * `GET /api/v1/activity/safety-check`: Evaluates real-time safety status from latest CGM reading.
       * `GET /api/v1/activity/recommendations`: Returns personalized safe activity suggestions.
  3. **Next.js Web UI (`apps/web/src/app/workout/page.js`):**
     - Global navigation header updated with "Workout Planner" link pointing to `/workout`.
     - Dynamic Real-Time Safety Interlock Hero Banner:
       * Green: **"SAFE TO EXERCISE"** (Glucose in 90-250 mg/dL target zone).
       * Red Lockout: **"EXERCISE LOCKED - LOW SUGAR (<90 mg/dL)"** with emergency carb checklist.
       * Amber Lockout: **"EXERCISE CAUTION - HIGH SUGAR (>250 mg/dL)"** with hydration alert.
     - 1-Click quick workout presets (30m Brisk Walk, 20m Light Jog, 25m Cycling, 30m Swimming, 20m Resistance Dumbbells, 25m Gentle Yoga).
     - Interactive custom workout logger with live duration slider and real-time predicted glucose drawdown preview.
     - Interactive SVG 2-hour workout and post-workout recovery kinetic curve.
     - Recent workout activity history table with calories burned and glycemic safety tags.
     - Pre-workout snack advice and hydration guidelines.
     - STRICT NON-NEGOTIABLE RULE: Zero emojis! Use Lucide React library icons only (`Dumbbell`, `Activity`, `Flame`, `ShieldAlert`, `CheckCircle2`, `Heart`, `Lock`, `Unlock`, `Clock`, `Footprints`, `Plus`, `Sparkles`, `TrendingDown`).
     - Prominent non-clinical simulation disclaimer banners (ADR-007, ADR-010).
  4. **Verification & Tests:**
     - Python unit tests in `services/ai-engine/tests/test_workout_engine.py`.
     - Node integration tests in `apps/api/tests/activity.test.js`.
     - Jest component tests in `apps/web/tests/workout.test.js`.
     - Next.js production build exits code 0.
- **Acceptance Criteria:**
  1. Hypoglycemia lockout (<90 mg/dL) strictly flags activity as unsafe and prevents reckless exercise recommendations.
  2. Hyperglycemia caution (>250 mg/dL) locks out high-intensity anaerobic workouts.
  3. Safe workouts calculate physiologically bounded drawdowns ($-120$ to $0$ mg/dL).
  4. Logging a workout successfully persists to MongoDB and bridges to `SimulatorEngine` if active.
  5. UI is 100% free of emojis and all unit/integration tests pass across all services.

### `TASK-M7-FULL`: Emergency Detection and Response Engine: Critical Threshold Alerting, Multi-Stage Escalation & Simulated SOS Dispatch
- **Module:** M7 (Emergency Response Engine)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-M6-FULL`
- **Architectural Reference:** `ADR-006`, `ADR-007`, `ADR-011`
- **Description:**  
  Develop the complete end-to-end intelligent emergency detection and multi-stage escalation workflow across the monorepo:
  1. **Backend Alert Rules Engine (`apps/api/src/modules/alerts/alertEngine.js`):**
     - Real-time evaluation on every incoming CGM reading or manual injection:
       * **CRITICAL_HYPO:** Glucose $<54$ mg/dL OR ($<70$ mg/dL with velocity $dG/dt < -2.5$ mg/dL/min). Severity: `CRITICAL`.
       * **WARNING_HYPO:** Glucose $54–69$ mg/dL. Severity: `WARNING`.
       * **CRITICAL_HYPER:** Glucose $>300$ mg/dL. Severity: `CRITICAL`.
       * **WARNING_HYPER:** Glucose $250–300$ mg/dL. Severity: `WARNING`.
     - Smart Alert Suppression / Cooldown:
       * 15-minute cooldown per severity tier to prevent notification flooding, with immediate override if severity increases (e.g. WARNING $\rightarrow$ CRITICAL).
     - State machine lifecycle:
       `TRIGGERED` $\rightarrow$ `STAGE_1_PATIENT_COUNTDOWN` $\rightarrow$ (`ACKNOWLEDGED` OR `STAGE_2_CAREGIVER_ESCALATED` $\rightarrow$ `STAGE_3_SOS_DISPATCHED`).
  2. **Express Endpoints & Persistence (`apps/api`):**
     - Mongoose Schema `apps/api/src/models/alert.model.js`:
       * Fields: `userId`, `deviceId`, `glucose`, `rateOfChange`, `alertType`, `severity`, `status` (`triggered`, `acknowledged`, `caregiver_escalated`, `sos_dispatched`, `resolved`), `acknowledgedBy`, `acknowledgedAt`, `countdownSeconds` (default 60), `caregiverNotified`: Boolean, `simulatedSos`: { `dispatched`: Boolean, `etaMinutes`: Number, `coords`: { `lat`: Number, `lng`: Number }, `dispatchedAt`: Date }, `source: "simulation"`, `timestamp`.
     - Controller & Routes in `apps/api/src/routes/alert.routes.js` mounted at `/api/v1/alerts`:
       * `GET /api/v1/alerts/active`: Returns currently unacknowledged / active emergency alert.
       * `POST /api/v1/alerts/acknowledge`: Patient or caregiver acknowledgment (`{ alertId, actionTaken: "fast_carbs" | "safe" }`).
       * `POST /api/v1/alerts/escalate-caregiver`: Advances stage to Stage 2 (caregiver notification).
       * `POST /api/v1/alerts/dispatch-sos`: Simulates Stage 3 EMS ambulance dispatch with mock GPS coordinates and ETA tracking.
       * `GET /api/v1/alerts/history`: Chronological audit log of past emergency events.
     - Socket.IO Real-Time Dispatch:
       * Emits `cgm:alert` on critical breach.
       * Emits `cgm:alert_acknowledged` on user resolution.
       * Emits `cgm:sos_status` on stage progression.
  3. **Next.js Web UI Components & Emergency Route (`apps/web`):**
     - **Global Emergency Alert Modal (`apps/web/src/components/EmergencyAlertModal.jsx`):**
       * Mounted at root layout (`apps/web/src/app/layout.js`) or patient dashboard, actively listening for `cgm:alert`.
       * High-contrast pulsing emergency siren modal (red backdrop for Critical Hypo, amber for Hyper).
       * 60-second animated circular/linear countdown timer.
       * One-click "I AM SAFE / ACKNOWLEDGE" primary button.
       * Fast-action guidance: "Consume 15g fast-acting carbs (fruit juice, glucose tabs). Recheck in 15 min."
       * Optional sound toggle (Web Audio API synthetic pulse tone or audible alert chime) with mute button.
       * When countdown hits 0: Automatically transitions to Stage 2 Caregiver SOS + Stage 3 Simulated Dispatch!
     - **Dedicated Emergency Hub Page (`apps/web/src/app/emergency/page.js`):**
       * Top navigation link "Emergency Hub" in `apps/web/src/app/layout.js`.
       * Live Emergency Status Card: Active alert details or "All Systems Normal" green banner.
       * Multi-Stage Escalation Visualizer:
         - Stage 1: Patient Notification (Timer & Acknowledge status).
         - Stage 2: Caregiver Alert (Simulated SMS / Push notification sent to caregiver contact).
         - Stage 3: Simulated Ambulance & EMS Dispatch Card with simulated real-time GPS tracking (simulated coordinates `13.0827, 80.2707`), simulated vehicle ID, and live ETA countdown.
       * One-touch Emergency Simulator Triggers:
         - "Simulate Severe Hypo Emergency (<54 mg/dL)"
         - "Simulate Precipitous Drop (-3.2 mg/dL/min)"
         - "Simulate Hyperglycemic Crisis (>300 mg/dL)"
       * Emergency Protocol & "Rule of 15" Educational Cheatsheet.
       * Emergency Contacts Roster (Simulated primary caregiver, endocrinologist, dispatch center).
       * Emergency Incident History Log.
  4. **Strict Rules & Safety Protocol (ADR-007, ADR-011, AGENTS.md):**
     - STRICTLY ZERO EMOJIS in code or UI! Exclusively Lucide React icons (`Siren`, `ShieldAlert`, `PhoneCall`, `Ambulance`, `CheckCircle2`, `Clock`, `MapPin`, `Activity`, `Volume2`, `VolumeX`, `AlertTriangle`, `HeartPulse`).
     - MANDATORY `"source": "simulation"` on all alerts, payloads, and mock SOS data.
     - 100% SIMULATED DISPATCH: Prominent banner stating: "SIMULATION ONLY: No actual emergency services (911/112) are contacted."
     - Unacknowledged emergency is labeled "Unacknowledged Emergency Simulation", never clinical confirmation of unconsciousness.
  5. **Verification & Tests:**
     - Node backend tests in `apps/api/tests/alert.test.js`:
       * Alert rules evaluation (<54 mg/dL triggers critical alert, 15-min cooldown suppresses duplicate, stage escalation).
       * Acknowledge endpoint cancels alert and resets status.
       * Simulated SOS dispatch generates valid coordinates and ETA.
     - Jest web component tests in `apps/web/tests/emergency.test.js`:
       * Modal renders on critical alert and counts down.
       * Clicking acknowledge cancels alert.
       * Zero emojis verified via regex audit.
     - Next.js production build exits code 0 (`9/9` static routes).
- **Acceptance Criteria:**
  1. CGM readings with glucose $<54$ mg/dL or $dG/dt < -2.5$ mg/dL/min trigger CRITICAL alert emitted over Socket.IO within 100ms.
  2. Emergency Modal pops up on Patient Dashboard and Emergency Hub with 60-second countdown.
  3. Patient can click "I Am Safe / Acknowledge" to disarm alert, update database status, and stop countdown.
  4. Expiry of countdown triggers simulated Caregiver Alert and simulated Ambulance SOS dispatch with simulated GPS map tracking.
  5. Emergency Hub route `/emergency` provides manual trigger testing, live escalation tracking, and incident history.
  6. Zero emojis across all new frontend files; all test suites pass.

### `TASK-M8-FULL`: Caregiver and Doctor Portal: Multi-Role Oversight, Patient Roster & Ambulatory Glucose Profile (AGP) Report
- **Module:** M8 (Caregiver & Doctor Clinical Portal)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-M7-FULL`
- **Architectural Reference:** `ADR-007`, `ADR-012`
- **Description:**  
  Implement the multi-stakeholder clinical oversight platform for family caregivers and endocrinologists:
  1. **Backend Clinical & Caregiver Service (`apps/api`):**
     - Mongoose Schema `apps/api/src/models/clinicalNote.model.js`:
       * Fields: `patientId`, `doctorName`, `noteType` (`routine_review`, `urgent_consult`, `therapy_adjustment`), `assessment`, `recommendations` (strictly lifestyle/diet/hydration educational guidance; no insulin titration), `source: "simulation"`, `timestamp`.
     - Controller & Routes in `apps/api/src/routes/clinical.routes.js` mounted at `/api/v1/clinical`:
       * `GET /api/v1/clinical/patients`: Returns all monitored clinical personas (VP-01 through VP-06) with live simulated status, current glucose, risk tier, trend arrow, and active emergency status.
       * `GET /api/v1/clinical/agp/:patientId`: Computes international consensus standard AGP metrics:
         - Time-in-Range percentages: In Range ($70–180$ mg/dL), High ($181–250$ mg/dL), Very High ($>250$ mg/dL), Low ($54–69$ mg/dL), Very Low ($<54$ mg/dL).
         - Glycemic Variability ($CV = SD / \text{Mean} \times 100\%$, Target $\le 36\%$).
         - Glucose Management Indicator ($GMI = 3.31 + 0.02392 \times \text{Mean}$, in $\%$, estimated HbA1c).
         - 24-hour percentile curve (10th, 25th, 50th median, 75th, 90th percentiles).
       * `POST /api/v1/clinical/notes`: Save consultation note.
       * `GET /api/v1/clinical/notes/:patientId`: Fetch consultation history for patient.
       * `POST /api/v1/clinical/caregiver/acknowledge`: Caregiver remote acknowledgment for dependent patient.
  2. **Next.js Web UI (`apps/web`):**
     - Global Navigation Header updated with:
       * "Caregiver Portal" pointing to `/caregiver`
       * "Doctor / Clinical AGP" pointing to `/clinical`
     - **Caregiver Portal Page (`apps/web/src/app/caregiver/page.js`):**
       * Multi-patient live monitoring grid: cards for each patient with glucose badge, trend arrow, last reading time, and active alert pill.
       * Urgent Caregiver Escalation Banner: Highlights any patient currently in Stage 2/3 emergency with a 1-click "Acknowledge as Caregiver" action.
       * Caregiver quick contact shortcuts ("Call Patient", "Notify Dispatch").
       * Recent glycemic events log across assigned dependents.
     - **Doctor / Clinical AGP Portal (`apps/web/src/app/clinical/page.js`):**
       * Patient selector (VP-01 through VP-06).
       * Standard Ambulatory Glucose Profile (AGP) Clinical Report Card:
         - Mean Glucose, GMI (est. HbA1c), Glycemic Variability $CV$ with clinical target indicators.
         - 5-Tier Time-in-Range (TIR) stacked horizontal bar meter with ADA benchmark targets (Green $>70\%$, Amber $<25\%$, Red $<4\%$, Dark Red $<1\%$).
         - Ambulatory Glucose Profile 24-Hour Percentile Curve chart (50th median line, 25th-75th IQR shading, 10th-90th outer range).
         - Daily Glucose Heatmap / Modal Day Profile.
         - Physician Consultation Notes log with interactive "Add Clinical Note" modal.
         - Export/Print Report simulation button.
  3. **Strict Rules & Safety Safeguards:**
     - ZERO EMOJIS! Exclusively Lucide React library icons (`Stethoscope`, `Users`, `Activity`, `FileText`, `CheckCircle2`, `AlertTriangle`, `HeartPulse`, `Clock`, `ShieldAlert`, `Download`, `TrendingUp`, `Plus`, `Phone`, `Eye`).
     - ZERO insulin titration prescriptions or drug dosages (ADR-007).
     - Prominent non-device educational simulation disclaimer across all views.
     - Unit & integration tests in `apps/api/tests/clinical.test.js` and `apps/web/tests/clinical.test.js`.
- **Acceptance Criteria:**
  1. Caregiver page `/caregiver` displays patient roster with live simulated metrics and lets caregiver remotely acknowledge emergency alerts.
  2. Clinical page `/clinical` computes and displays standard AGP report: TIR bar with 5 zones, GMI, $CV$, and 24-hour percentile curve.
  3. Doctor consultation notes can be authored, saved to MongoDB, and retrieved per patient.
  4. 0 emojis across all new frontend files; all test suites pass; Next.js build exits code 0.

### `TASK-E2E-01`: Full System Integration, Verification & Multi-Module End-to-End Demonstration Protocol
- **Module:** E2E (System Hardening & Demonstration)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-M8-FULL`
- **Architectural Reference:** `ADR-001` through `ADR-012`
- **Description:**  
  Execute full monorepo end-to-end integration and create a unified launch script / documentation guide for live demonstration:
  1. **Comprehensive Demonstration Script & Run Orchestrator:**
     - Create an automated startup script `scripts/demo_runner.js` or root npm script (`npm run demo` / `npm run dev:all`) that checks MongoDB connection, launches Express API on port 5000, Python AI Engine on port 8000, and Next.js Frontend on port 3000.
  2. **E2E Integration Health Verification (`apps/api/tests/e2e.test.js`):**
     - Full automated scenario walk-through test:
       * Persona VP-03 telemetry stream initialization.
       * Meal ingestion trigger with AI spike forecast.
       * Workout logging with hypoglycemia lockout validation.
       * Hypoglycemia event injection with emergency alert modal escalation (Stage 1 -> Stage 2 -> Stage 3).
       * Remote caregiver acknowledgment from Caregiver Portal.
       * Doctor AGP clinical profile compilation and clinical note entry.
  3. **Documentation & User Guide Updates:**
     - Update `README.md` with:
       * Complete module feature matrix (M1 through M8).
       * Exact steps to start and test the full application.
       * All interactive routes (`/`, `/simulation`, `/diet`, `/workout`, `/emergency`, `/caregiver`, `/clinical`).
       * Clinical safety disclaimers and educational boundaries.
- **Acceptance Criteria:**
  1. Full test suite executes cleanly with 0 failures across all 3 stacks (Python, Node API, Next.js Web).
  2. `README.md` reflects complete documentation of all 8 modules.
  3. Next.js production build exits code 0 with all 11 static routes operational.

### `TASK-M8-01`: Role-Based Access Control (Patient, Caregiver, Doctor)
- **Module:** M8 (Caregiver & Doctor Clinical Portal / Auth)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-M8-FULL`
- **Architectural Reference:** `ADR-007`, `ADR-012`, `ADR-013`
- **Description:**  
  Implement zero-dependency JWT authentication and Role-Based Access Control (`patient`, `caregiver`, `doctor`) across `apps/api` and `apps/web`:
  1. **Backend Authentication & RBAC Middleware (`apps/api`):**
     - Native `node:crypto` HS256 JWT + salted `scryptSync` password helper (`apps/api/src/modules/auth/jwt.js`, `apps/api/src/config/index.js`).
     - Mongoose `User` model (`apps/api/src/models/user.model.js`) with `name`, `email`, `passwordHash`, `role` (`patient | caregiver | doctor`), `patientId`, `source: 'simulation'`, plus in-memory seeded demo accounts:
       * `patient@glucoguard.sim` (`Patient@123`, `patient`, `VP-03`)
       * `caregiver@glucoguard.sim` (`Caregiver@123`, `caregiver`)
       * `doctor@glucoguard.sim` (`Doctor@123`, `doctor`)
     - Auth Controller & Routes mounted at `/api/v1/auth` (`POST /register`, `POST /login`, `POST /demo-login`, `GET /me`).
     - Auth Middleware (`apps/api/src/middleware/auth.middleware.js`): `authenticate` (`401` if missing/invalid Bearer JWT) and `requireRole(...roles)` (`403` if role unauthorized).
     - Protect clinical routes in `apps/api/src/routes/clinical.routes.js`:
       * `GET /patients`: `authenticate`, `requireRole('caregiver', 'doctor')`
       * `GET /agp/:patientId`: `authenticate`, `requireRole('patient', 'caregiver', 'doctor')`
       * `GET /notes/:patientId`: `authenticate`, `requireRole('patient', 'caregiver', 'doctor')`
       * `POST /notes`: `authenticate`, `requireRole('doctor')`
       * `POST /caregiver/acknowledge`: `authenticate`, `requireRole('caregiver', 'doctor')`
     - Update `apps/api/tests/clinical.test.js` and `apps/api/tests/e2e.test.js` to sign in and attach real Bearer JWTs for Caregiver and Doctor calls, and add `apps/api/tests/auth.test.js` testing registration, login, `401` missing/tampered tokens, and `403` cross-role denial.
  2. **Frontend Auth, Login Page & RoleGuard (`apps/web`):**
     - `apps/web/src/lib/auth.js`: Token & user session persistence helpers (`localStorage`) + `getAuthHeaders()` helper.
     - `apps/web/src/app/login/page.js`: Clean Sign-In / Registration page + 1-click Demo Role Login cards (Patient, Caregiver, Doctor). Zero emojis; Lucide icons only (`Lock`, `ShieldCheck`, `UserCheck`, `Stethoscope`, `Users`, `Activity`, `LogIn`, `UserPlus`, `AlertTriangle`).
     - `apps/web/src/components/NavbarAuthStatus.jsx`: Client nav control in `apps/web/src/app/layout.js` displaying active user/role badge, Sign Out, or "Sign In" link to `/login`.
     - `apps/web/src/components/RoleGuard.jsx`: Protects `/caregiver` (`['caregiver', 'doctor']`) and `/clinical` (`['doctor']`). When unauthenticated or wrong role, shows explicit `Access Restricted (RBAC)` screen with `/login` link and 1-click simulation role switch buttons.
     - Update `apps/web/src/app/caregiver/page.js` and `apps/web/src/app/clinical/page.js` to send `Authorization: Bearer` headers and wrap views in `RoleGuard`.
     - Add `apps/web/tests/auth.test.js` and update `apps/web/tests/clinical.test.js` to verify both authorized role rendering and `RoleGuard` blocking when signed in as `patient`.

### `TASK-M7-03-MAP`: Interactive Simulated SOS Dispatch Map UI & Live Route Tracker
- **Module:** M7 (Emergency Response Engine)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-M7-FULL`
- **Architectural Reference:** `ADR-007`, `ADR-011`, `ADR-013`
- **Description:**  
  Upgrade Stage 3 Simulated EMS Dispatch visualization in `/emergency` with an interactive spatial route map:
  1. **Component `apps/web/src/components/SimulatedSosMap.jsx`:**
     - Renders an interactive vector geospatial street grid & dispatch route polyline from EMS Base Station (`13.0604° N, 80.2496° E`) to Patient Simulated Location (`activeAlert?.simulatedSos?.coords || { lat: 13.0827, lng: 80.2707 }`).
     - Animates ambulance marker (`AMB-GLUCO-108`) along route progress derived from ETA (`simulatedEta`), showing distance remaining (km), telemetry pulse rings, and simulated ETA badge.
     - Interactive map controls: Zoom In (`+`), Zoom Out (`-`), Recenter, and View Mode toggle (`Vector Tactical Map` vs `OpenStreetMap Preview` when online, plus optional Google Maps Embed link/frame if `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is configured).
     - Strict zero-emoji Lucide icons (`MapPin`, `Ambulance`, `Navigation`, `ZoomIn`, `ZoomOut`, `Crosshair`, `Layers`, `Radio`) + `"SIMULATED GPS TELEMETRY — NO REAL DISPATCH"` badge.
  2. **Integration in `apps/web/src/app/emergency/page.js`:**
     - Embed `SimulatedSosMap` inside Stage 3 Simulated EMS Dispatch panel and allow opening interactive map preview directly for testing.
  3. **Verification:** Expand `apps/web/tests/emergency.test.js` to test `SimulatedSosMap` coordinates, zoom/mode controls, and disclaimer visibility.

### `TASK-M3-HORIZON`: Dashboard Multi-Horizon Switcher (1h/3h/6h/24h) & Telemetry Gap Buffering
- **Module:** M3 (Real-Time Patient Dashboard)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-INT-01`
- **Architectural Reference:** `ADR-004`, `ADR-007`, `ADR-013`
- **Description:**  
  Add configurable multi-hour history windows and telemetry connection-gap buffering resilience:
  1. **Backend History Horizon Support (`apps/api/src/routes/cgm.routes.js`):**
     - Support optional query parameters `hours` (`1 | 3 | 6 | 24`) and `backfill` (`true | false`) on `GET /api/v1/cgm/history` (up to `500` readings), preserving backward compatibility when `hours` is omitted.
     - When `backfill=true` and stored points cover less than the requested window, deterministically synthesize realistic prior physiological points for the active persona tagged `"source": "simulation"` so multi-hour charts (`6H`, `24H`) render rich clinical context immediately.
  2. **Frontend Horizon Switcher & Disconnect Buffering (`apps/web/src/app/page.js`, `apps/web/src/components/GlucoseChart.jsx`):**
     - Add `1H`, `3H`, `6H`, `24H` timeframe selector buttons inside `GlucoseChart` / Dashboard header (`data-testid="horizon-1h"`, etc.) triggering dynamic history fetches (`hours` + `backfill=true`) and recalculating TIR % across the selected horizon.
     - Add connection-gap / buffering banner when Socket.IO disconnects after having received telemetry ("Connection Interrupted — Buffering missed window; auto-resync on reconnect"), plus automatic missed-history resync upon Socket.IO reconnect.
  3. **Verification:** Add backend horizon/backfill assertions in `apps/api/tests/integration.test.js` and frontend timeframe + disconnect-banner tests in `apps/web/tests/page.test.js`.

### `TASK-UI-PHASE1`: Visual-First UI Overhaul Phase 1: Left Sidebar App Shell, Arc Gauge, TIR Donut Ring & Hero Chart
- **Module:** M3 (App Shell & Real-Time Patient Dashboard)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-M3-HORIZON`
- **Architectural Reference:** `ADR-007`, `ADR-008`, `ADR-014`
- **Description:**  
  Execute Phase 1 of the Visual Hierarchy & Data Visualization Overhaul to eliminate text overload and establish scannable visual-first medical UI:
  1. **Clean Left-Sidebar App Shell (`apps/web/src/components/AppShell.jsx`, `PrimaryNavLinks.jsx`, `NavbarAuthStatus.jsx`, `apps/web/src/app/layout.js`):**
     - Replace thick sticky top warning bar and cluttered horizontal 7-pill navbar with a clean responsive **Left Sidebar (`w-64`)** grouping navigation into 3 sections (*Monitoring*, *AI Planners*, *Clinical & Safety*) with Lucide icons and `aria-current="page"`, plus mobile slide-out drawer button (`Menu`/`X`).
     - Slim top bar showing compact `"SIMULATION MODE • Non-Medical Prototype"` pill + interactive **Safety Notice `(i)`** popover/modal revealing full ADR-007 clinical boundaries, alongside `<NavbarAuthStatus />` and compact GitHub link.
  2. **Visual Telemetry Gauges (`apps/web/src/components/GlucoseArcGauge.jsx`, `apps/web/src/components/TirDonutCard.jsx`, `apps/web/src/components/MetricCards.jsx`):**
     - **`GlucoseArcGauge.jsx`:** Semi-circular SVG Arc Gauge (`40–400` mg/dL) with colored zone arcs (Red `<70`, Emerald `70–180`, Amber `181–250`, Rose `>250`), animated radial needle/marker, large tabular readout, trend velocity arrow, `"Interstitial Glucose"` label, and `"source: simulation"` tag.
     - **`TirDonutCard.jsx`:** Interactive SVG Donut Ring displaying centered `% In Target`, 3-zone arc proportions (`Low`, `Target 70–180`, `High`), concise 3-item percentage legend, inline mini SVG sparkline of recent readings, and `"Metabolic Status"` badge.
     - Refactor `MetricCards.jsx` into a compact, scannable secondary status strip (`Profile`, `Device / Battery`, `Live Sync Time`, `Active Event`) with minimal text bloat.
  3. **Above-the-Fold Hero Layout (`apps/web/src/app/page.js`):**
     - Compact 1-row Patient Header (title `<h1>Patient Continuous Glucose Monitor</h1>`, Persona badge, `Clinical View` / `Senior Care View` toggle, Socket status pill).
     - Above-the-fold 2-column Visual Hero (`lg:grid-cols-12`): Left 4 columns stack `GlucoseArcGauge` + `TirDonutCard`; Right 8 columns immediately showcase `<GlucoseChart />` (with `1H / 3H / 6H / 24H` buttons) so live graph and gauges are visible immediately without scrolling!
     - Visual Connected 4-Node Forecast Track in `AIPredictionCard.jsx` (`Now -> +15 Minutes -> +30 Minutes -> +45 Minutes`) with visual confidence range bars, single-line breach status pill, and compact `MAE:` / `Zero-Leakage` badges cleanly preserved.
     - Compact collapsible `Non-Clinical Simulation Prototype Notice` strip at bottom of dashboard (concise summary visible + expandable full ADR-007 detail).
     - Zero regressions in Senior Care View, Tamil/Tanglish TTS, or `/simulation` route isolation.
  4. **Verification & Strict Rules:**
     - Zero emojis across all files; exclusively Lucide React library icons and crisp SVG graphics.
     - Consult `modern-web-guidance` before frontend changes (popover/disclosure, responsive sidebar/nav accessibility).
     - Add unit tests in `apps/web/tests/page.test.js` verifying `GlucoseArcGauge`, `TirDonutCard`, sidebar/safety-notice popover or compact clinical notice, and preserved assertions; ensure all Jest (`apps/web`), Node (`apps/api`), Pytest (`services/ai-engine`), and `next build` pass cleanly.

### `TASK-UI-CHART-FIX`: Fix Recharts Blank Graph Collapse Inside Flexbox Containers (GlucoseChart + Simulator Lab)
- **Module:** M3 (Patient Dashboard & Simulation Lab Charts)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-UI-PHASE1`
- **Architectural Reference:** `ADR-014`
- **Description:**  
  Resolve the blank Recharts `<ResponsiveContainer>` regression introduced in commit `225bd94`:
  1. **Root Cause:** Putting `flex flex-col` on `GlucoseChart.jsx`'s outer wrapper alongside `flex-1 min-h-[280px]` (`flex-basis: 0%`) caused Recharts `<ResponsiveContainer width="100%" height="100%">` to measure an indefinite/zero height (`calculatedHeight = 0`) when mounted inside auto-height containers (both `/simulation` and `/` flex columns), resulting in a completely blank white chart box even with 50 readings loaded.
  2. **Fix in `apps/web/src/components/GlucoseChart.jsx`:**
     - Replace `className="w-full h-72 sm:h-80 flex-1 min-h-[280px] pt-2"` with `className="w-full h-[300px] sm:h-[320px] shrink-0 pt-2"` (remove `flex-1`).
     - Pass explicit numeric height `<ResponsiveContainer width="100%" height={300}>` so Recharts unconditionally calculates `height = 300px` regardless of CSS Flexbox/Grid nesting.
  3. **Polish in `apps/web/src/app/simulator/page.js`:**
     - Clean up the redundant double-card border wrapping `<GlucoseChart readings={readings} />` while keeping the `Latest` reading status strip cleanly visible above or integrated.
  4. **Verification:**
     - Add regression test in `apps/web/tests/page.test.js` asserting `<GlucoseChart />` renders a non-zero height chart container (`.recharts-responsive-container` style `height: 300px` and non-empty SVG/LineChart without `flex-1` collapse).
     - Run `npm.cmd --prefix apps/web test`, `npm.cmd --prefix apps/web run build`, and verify cleanly in Chromium/Playwright if available or via DOM inspection.

### `TASK-UI-PHASE2`: Dashboard Card Craft Polish & Visual-First Diet and Workout Planners
- **Module:** M3, M5, M6 (Card Craft + Diet Planner + Workout Planner Visual Overhaul)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-UI-CHART-FIX`
- **Architectural Reference:** `ADR-007`, `ADR-009`, `ADR-010`, `ADR-015`
- **Description:**  
  Upgrade card visual craft on Patient Dashboard and transform Diet (`/diet`) & Workout (`/workout`) planners from word-heavy forms into intuitive visual-first interfaces:
  1. **Dashboard Card Craft Polish (`MetricCards.jsx`, `AIPredictionCard.jsx`, `GlucoseArcGauge.jsx`, `TirDonutCard.jsx`):**
     - `MetricCards.jsx`: Add tinted squircle icon badges (`User`, `Battery`, `Radio`, `Activity`), soft top accent borders (`border-t-2` / subtle gradients), a visual **5-cell segmented Battery Meter**, **animated signal strength bars** for `Sensor Link`, and subtle hover lift. Preserve existing labels (`Patient Profile`, `Sensor Link`, `Trend Momentum`).
     - `GlucoseArcGauge.jsx` & `TirDonutCard.jsx`: Add inner concentric gradient sheen + crisp `70`/`180` radial ticks and directional trend chip (`TrendingUp` / `TrendingDown` / `Minus`) on Arc Gauge; add SVG `<linearGradient>` area fill under the inline trend sparkline and subtle drop-shadow on Donut segments.
     - `AIPredictionCard.jsx`: Add directional trend icon badges on `+15m / +30m / +45m` cards, clean zone-colored accent borders, and crisp min/projected/max CI range marker visuals while keeping `MAE:`, `Zero-Leakage`, and `+15 Minutes`/`+30 Minutes`/`+45 Minutes` labels intact.
  2. **Visual-First AI Diet Planner (`apps/web/src/app/diet/page.js`):**
     - Compact 1-row page header keeping `"AI Diet Planner & Nutritional Telemetry"`, `"Module M5"`, and `"source: simulation"`.
     - **Visual Prediction Studio (Top 3-Bento / Right Studio Panel):**
       * SVG **Glycemic Spike Dial Gauge** showing `+Delta mg/dL` across Green (`<30`), Amber (`30–55`), Rose (`>55`) zones (`Estimated Peak Delta`), plus peak countdown chip.
       * SVG **Macro Composition Donut Ring** (`Carbs`, `Protein`, `Fat`, `Fiber` centered around total kcal & grams, keeping label `"Macro Composition"`).
       * Gradient **2-Hour Excursion Projection** SVG area curve with green safe band threshold & peak marker pin.
     - **Visual Meal Preset Cards:** Add food-category Lucide icon avatars (`Coffee`, `Utensils`, `Salad`, `Soup`, `Sandwich`, `CupSoda`), colored GI pills, and mini 3-color macro progress bars inside each card; remove multi-line prose descriptions.
     - **Visual Swaps Comparison Cards & Guidelines (`Intelligent Low-GI Food Substitutions`, `Diabetic Healthy Plate Guidelines`):** Render swaps as sleek **Before GI pill → Arrow → After GI pill** visual cards with bold `-X mg/dL` savings badges. Keep guidelines as crisp icon checklist tiles and logged meal history clean.
     - Collapse `Non-Clinical Medical Simulation Boundary` into a clean collapsible `<details>` strip at bottom (preserving exact `"prescribe, or titrate insulin doses"` and `"educational simulation prototype"` phrasing!).
  3. **Visual-First AI Workout Planner (`apps/web/src/app/workout/page.js`):**
     - Compact header keeping `"AI Workout Planner & Glycemic Safety Engine"`, `"Module M6"`, and `"source: simulation"`.
     - **Visual Safety Interlock Dial & Glucose Threshold Strip:** Large status dial (`GO` / `LOCKED` / `CAUTION`) + horizontal `40–400` mg/dL threshold bar pinning current glucose relative to `90` lockout and `250` hyper limits, alongside clean scenario switcher buttons (`Safe (135 mg/dL)`, `Low / Hypo (78 mg/dL)`, etc.) and exact safety titles (`Interlock Disengaged`, `Clinical Lockout Active`, `Exercise Locked: Low Glucose Level`, `DO NOT EXERCISE`).
     - **Visual Workout Presets:** Activity Lucide icons (`Footprints`, `Zap`, `Bike`, `Waves`, `Dumbbell`, `Heart`) + visual **3-Bar Effort Meter** (`Low=1`, `Moderate=2`, `High=3`) + `MET` / `mins` pills, removing dense prose.
     - **Visual Drawdown Panel:** Drop gauge (`Estimated Glucose Drawdown`), **Start → Projected Nadir transition pill**, **Calorie Burn visual ring**, and **2-Hour Drawdown & Recovery Curve** with shaded red `<70` danger floor.
     - **Visual 4-Step Rule of 15 Strip:** Connected 4-card visual step flow (`1. Stop` -> `2. 15g Carbs` -> `3. Wait 15m` -> `4. Recheck`) keeping exact heading `"Hypoglycemia Emergency Protocol: The Rule of 15"` and `"15g of fast-acting simple carbohydrates"`.
     - Collapse `Non-Clinical Exercise Simulation Boundary` into a clean bottom `<details>` strip preserving `"educational simulation prototype"`.
  4. **Verification:**
     - Zero Unicode emojis across all source files (`apps/web/src`).
     - Add/update Jest visual aid assertions in `apps/web/tests/diet.test.js`, `apps/web/tests/workout.test.js`, and `apps/web/tests/page.test.js` (keeping 100% pass rate!).
     - Run `npm.cmd --prefix apps/web test`, `npm.cmd --prefix apps/web run build`, and `npm.cmd --prefix apps/api test`.

### `TASK-PATIENT-ROSTER`: Unified 6-Patient Simulation Selector, Single-Patient Dashboard Sync & All-6 Caregiver Roster
- **Module:** M1, M2, M3, M8 (Personas + Simulator Engine + Dashboard Sync + Caregiver Portal)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-UI-PHASE2`
- **Architectural Reference:** `ADR-002`, `ADR-004`, `ADR-007`, `ADR-012`, `ADR-013`, `ADR-016`
- **Description:**  
  Replace generic `"Select Clinical Persona"` labeling with a unified **6-patient selector** in Simulation Lab so selecting any patient drives that specific patient's live view across Patient Dashboard (and planner/emergency context), while Caregiver Portal displays full live details for **all 6 patients** simultaneously:
  1. **6 Synthetic Patient Identities (`apps/api/src/simulator/personas.js` & `simulatorEngine.js`):**
     - Enrich `VP-01`..`VP-06` with `patientName`, `age`, `condition`, and `riskTier` while preserving all existing fields (`id`, `name`, `userId`, `deviceId`, `baseline`, `minBaseline`, `maxBaseline`, `targetRange`, `volatility`, `arPhi`, `circadianAmplitude`, `clearanceRate`, `insulinSensitivity`, `description`):
       * `VP-01`: `Sarah Miller`, Age 29, `Healthy (Non-Diabetic)`, `LOW`
       * `VP-02`: `Elena Vance`, Age 34, `Well-Managed Type 1`, `MODERATE`
       * `VP-03`: `Alex Morgan`, Age 28, `Brittle Type 1 (High Risk)`, `HIGH`
       * `VP-04`: `Arthur Chen`, Age 62, `Type 2 (Insulin Resistant)`, `MODERATE`
       * `VP-05`: `Rajesh Patel`, Age 54, `Pre-Diabetes (IGT)`, `LOW`
       * `VP-06`: `Liam Carter`, Age 25, `Active Athlete`, `LOW`
     - Attach `personaId: this.persona.id` and `patientName: this.persona.patientName` alongside existing telemetry payload keys in `simulatorEngine.js`.
  2. **Backend Active Patient Selection & Per-Patient Scoping (`apps/api`):**
     - `simulator.service.js`: Track `selectedPersonaId` (default `'VP-03'`), maintain `latestReadingsByPersona` & `recentReadingsByPersona` maps updated on every tick, add `selectPatient(personaId)` (switching running engine stream cleanly if active, or updating selected idle patient & emitting `cgm:status`), and expose `personaId`, `patientName`, `condition`, `age`, `userId`, `deviceId`, `selectedPatient`, and `latestReading` in `getStatus()`.
     - `simulator.routes.js`: Add `POST /api/v1/simulator/select-patient` validating `personaId` (`400` on invalid ID) and returning `{ success: true, data: { status, selectedPatient }, source: 'simulation' }`.
     - `cgm.routes.js` & `cgmSocket.js`: Strictly scope `GET /api/v1/cgm/history` and `GET /api/v1/cgm/prediction` by patient (`personaId`, `userId`, `deviceId`) so one patient's readings never bleed into another; key Socket.IO rolling buffers per patient, pass exact `personaId` (fixing string name passed to `aiService.getPrediction`), tag `cgm:prediction` with `{ personaId, userId, deviceId }`, and listen for `simulator:select_patient`.
     - `clinical.controller.js`: Update `getPatients` (`GET /api/v1/clinical/patients`) to merge live active tick / `latestReadingsByPersona` / MongoDB latest query (`{ $or: [{ personaId: p.id }, { persona: p.id }, { userId: p.userId }, { deviceId: p.deviceId }] }`) / persona baseline for **all 6 patients**, returning `patientName`, `age`, `condition`, `isActiveInDashboard`, `isSimulating`, `caregiver`, `activeAlert`, and telemetry stats. Also include optional `patientName` on `clinical/page.js` `PERSONAS_LIST`.
  3. **Simulation Lab Patient Selector (`apps/web/src/app/simulator/page.js` & `SimulatorControls.jsx`):**
     - Change heading `"1. Select Clinical Persona"` -> **`"1. Select Patient"`** (and `SimulatorControls.jsx` label -> `"Select Patient"`).
     - Show all 6 named patients in dropdown options (`VP-0X • Patient Name — Condition (Fasting: X mg/dL)`), allow selecting patients even while running (switching cleanly), call `POST /api/v1/simulator/select-patient` + persist `glucoguard_active_patient_id` in `localStorage` immediately on selection, update Simulation Lab chart for the newly chosen patient, and show `Patient Name`, `Age`, `Condition` + quick `"View Patient Dashboard"` link in Column 1 preview.
  4. **Single-Patient Dashboard Sync (`apps/web/src/app/page.js`, `MetricCards.jsx`, `SeniorGlucoseView.jsx`, `/diet`, `/workout`, `/emergency`):**
     - Patient Dashboard syncs with `GET /api/v1/simulator/status`, `cgm:status` Socket.IO broadcasts, and `localStorage` changes so whichever patient is selected in Simulation Lab becomes the SOLE patient rendered on `/`: clear stale readings/alerts on patient switch, re-fetch patient-scoped history/prediction/alerts, filter incoming `cgm:reading` and `cgm:prediction` events to match the active patient, and display `patientName` + `condition` in header/profile card/Senior View.
     - Sync `/diet`, `/workout`, and `/emergency` `userId` with the active patient instead of hardcoding `'usr_patient_03'`.
  5. **All-6 Patients Live Caregiver Oversight (`apps/web/src/app/caregiver/page.js`):**
     - Render all 6 patients cleanly with `patientName`, `age`, `condition`, `VP-0X` badge, `ACTIVE` / `LIVE` badge when currently active/simulating in Simulation Lab, Current Glucose + Trend + Velocity, Target Range bar **with a live position pin marker**, Caregiver Name/Relation/Phone, Attending Physician, and a **"Monitor on Dashboard"** button (calls `POST /api/v1/simulator/select-patient` & opens/syncs `/`) alongside **"View AGP Profile"**.
     - Add live Socket.IO subscription (`cgm:reading`, `cgm:status`, `cgm:alert`, `cgm:alert_acknowledged`) on `/caregiver` alongside polling while preserving RBAC (`RoleGuard`).
- **Acceptance Criteria:**
  1. Simulation Lab header reads `"1. Select Patient"` and offers 6 named patient profiles (`VP-01`..`VP-06`) that immediately sync via `POST /api/v1/simulator/select-patient` + Socket.IO + `localStorage`.
  2. Patient Dashboard (`/`) displays ONLY the selected patient's profile name, telemetry history, AI forecast, and emergency alerts with zero cross-patient reading bleed.
  3. Caregiver Portal (`/caregiver`) & `GET /api/v1/clinical/patients` display detailed live status cards for all 6 patients (`VP-01`..`VP-06`), reflecting simulator readings, target range markers, caregiver metadata, and active alerts.
  4. Zero Unicode emojis in source files (`apps/web/src`, `apps/api/src`); all API, Web Jest + Next.js build, and AI engine suites pass cleanly with new tests covering patient switching & per-patient scoping.

---

### `TASK-CAREGIVER-UPDATE`: Assign Abdul Ashik (+91 9600593690) as Primary Caregiver Across All 6 Patients
- **Module:** M3, M7, M8 (Senior Care View, Emergency Hub, Caregiver Portal & Demo Caregiver Auth)
- **Status:** **`IN_REVIEW`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-PATIENT-ROSTER`
- **Architectural Reference:** `ADR-007`, `ADR-011`, `ADR-013`, `ADR-016`
- **Description:**  
  Assign **Abdul Ashik** (`+91 9600593690`) as the **Primary Caregiver** across all 6 simulated patients (`VP-01`..`VP-06`), Demo Caregiver account, Patient Dashboard Senior Care View, Caregiver Oversight Portal, and Emergency Hub:
  1. **Backend Roster & Auth (`apps/api`):**
     - `apps/api/src/controllers/clinical.controller.js`: Update all 6 entries in `CAREGIVER_ROSTER` (`VP-01`..`VP-06`) to `caregiverName: 'Abdul Ashik'`, `relation: 'Primary Caregiver'`, `phone: '+91 9600593690'` (keeping per-patient `riskTier` and `assignedDoctor`), and update `caregiverAcknowledge` default parameter to `'Abdul Ashik (Primary Caregiver)'`.
     - `apps/api/src/models/user.model.js`: Update `usr_sim_caregiver_01` demo seed `name` to `'Abdul Ashik (Primary Caregiver)'` and sync `name` on `ensureDemoAccountsSeeded()` so existing MongoDB records also reflect the updated caregiver name cleanly.
  2. **Frontend Context, Senior View, Auth & Emergency Hub (`apps/web`):**
     - `apps/web/src/lib/patientContext.js`: Set `caregiverName: 'Abdul Ashik'`, `relation: 'Primary Caregiver'`, `phone: '+91 9600593690'` on all 6 `FALLBACK_PATIENTS`.
     - `apps/web/src/lib/auth.js`: Update Caregiver demo account `name` to `'Abdul Ashik (Primary Caregiver)'`.
     - `apps/web/src/components/SeniorGlucoseView.jsx`: Update fallback caregiver contact to `Abdul Ashik (Primary Caregiver)` and `+91 9600593690`.
     - `apps/web/src/app/emergency/page.js`: Update `buildEmergencyContacts` and Stage 2 Caregiver SOS card recipient to dynamically display `Abdul Ashik (Primary Caregiver)` and `+91 9600593690`.
     - `apps/web/src/app/caregiver/page.js`: Sanitize `tel:` links cleanly (`+919600593690`).
  3. **Tests & Verification:**
     - Update affected API & Web test suites (`clinical.test.js`, `e2e.test.js`, `auth.test.js`, `emergency.test.js`, `patientRoster.test.js`, `seniorView.test.js`) and verify all tests + build pass cleanly with zero Unicode emojis.
- **Acceptance Criteria:**
  1. All 6 patients on `/caregiver` and `GET /api/v1/clinical/patients` list `Abdul Ashik` and `+91 9600593690`.
  2. Senior Care View (`/`), Emergency Hub (`/emergency`), and Caregiver demo sign-in display `Abdul Ashik` and `+91 9600593690` regardless of which patient (`VP-01`..`VP-06`) is active.
  3. All API tests, Web Jest tests, Next.js build, and zero-emoji scan pass cleanly.

---

### `TASK-M4-FULL`: AI Intelligence Engine: Trend Analytics, Short-Term Forecasting (15/30/45m) & Anomaly Detection
- **Module:** M4 (AI Intelligence Engine)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-INT-01`
- **Description:**  
  Implement the AI Intelligence Engine in `services/ai-engine/` using Python, FastAPI, Scikit-learn, Pandas, and NumPy:
  1. **Submodule A (Trend Analytics & Velocity):**
     - Smooth finite-difference rate of change ($dG/dt$) and acceleration ($d^2G/dt^2$).
     - Categorize trajectory momentum.
  2. **Submodule B (Short-Term Glucose Forecasting):**
     - Implement benchmark-first machine learning models:
       * Linear/Ridge Regression with Polynomial Features (Baseline)
       * Random Forest Regressor / Gradient Boosting for non-linear kinetics
     - Multi-step forecasting for $+15$, $+30$, and $+45$ minutes ahead.
     - Calculate prediction intervals (confidence bounds).
     - Clinical threshold breach detector: predicts if glucose will cross $<70$ mg/dL (hypo) or $>180$ mg/dL (hyper) within the next 45 minutes and computes estimated time-to-breach.
     - Evaluate and log MAE and RMSE metrics on held-out temporal slices (strict zero-leakage validation).
  3. **Submodule C (Anomaly Detection):**
     - Unsupervised Isolation Forest model to flag unphysiological rates of change or sensor telemetry artifacts.
  4. **FastAPI Service Endpoints (`services/ai-engine`):**
     - `POST /api/v1/ai/predict`: Evaluates recent sequence of readings and outputs multi-step forecasts, confidence intervals, trajectory trend, and early breach warning.
     - `POST /api/v1/ai/anomaly`: Detects anomalies in latest reading relative to recent historical window.
  5. **Backend & Frontend Integration:**
     - In `apps/api`: Integrate `ai.service.js` to automatically fetch predictions when readings are ingested or requested, and emit `cgm:prediction` over Socket.IO.
     - In `apps/web`:
       * Render the dotted forecast line extending $+15$, $+30$, $+45$ minutes into the future directly on the Recharts graph!
       * Display an **AI Predictive Early-Warning Card** on the dashboard with projected glucose, time-to-breach countdown, and model performance metrics (MAE/RMSE).
       * Strictly adhere to UI guidelines: No emojis, only clean Lucide library icons, human-designed clinical SaaS layout.
- **Acceptance Criteria:**
  1. Microservice endpoints `POST /api/v1/ai/predict` and `POST /api/v1/ai/anomaly` operational with Pydantic validation and `"source": "simulation"`.
  2. Model outputs forecasts at $+15$, $+30$, and $+45$ minutes with bounded physiological values ($[40, 400]$ mg/dL).
  3. Anomaly detection identifies extreme sudden spikes or drops.
  4. Unit and integration tests pass in Python (`pytest`) and Node (`node --test`).
  5. Dashboard Recharts displays future trajectory line alongside real-time points without rendering glitches.
- **Expected Deliverables:**
  - `services/ai-engine/models/forecaster.py`
  - `services/ai-engine/models/anomaly_detector.py`
  - `services/ai-engine/models/trend_analyzer.py`
  - `services/ai-engine/routes/prediction_routes.py`
  - `services/ai-engine/tests/test_ai_engine.py`
  - `apps/api/src/services/ai.service.js`
  - `apps/web/src/components/AIPredictionCard.jsx`
  - Updated `apps/web/src/components/GlucoseChart.jsx` (with forecast trajectory)
- **Verification Evidence:**
  - `pytest` passes all tests with 0 failures.
  - Calling `/api/v1/ai/predict` returns valid forecasts and confidence bounds.
  - Dotted forecast line renders on `http://localhost:3000`.

---

### `TASK-INT-01`: Real-Time E2E Pipeline: MongoDB, Socket.IO Gateway & Interactive Next.js Dashboard
- **Module:** M2 (Data Pipeline) + M3 (Real-Time Dashboard)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** `TASK-M1-01`
- **Description:**  
  Bridge the Virtual CGM Simulator (M1) with the Express Backend (M2) and Next.js Frontend (M3):
  1. Configure MongoDB Atlas connection using provided credentials with Mongoose schema for `GlucoseReading`.
  2. Implement Socket.IO on Express server emitting `cgm:reading`, `cgm:status`, and `cgm:event`.
  3. Provide REST endpoints to control the simulator from the browser:
     - `GET /api/v1/simulator/status`
     - `GET /api/v1/simulator/personas`
     - `POST /api/v1/simulator/start` (personaId, intervalMs)
     - `POST /api/v1/simulator/pause`
     - `POST /api/v1/simulator/resume`
     - `POST /api/v1/simulator/stop`
     - `POST /api/v1/simulator/inject` (eventType)
     - `GET /api/v1/cgm/history?deviceId=...&limit=50`
  4. Ingest each reading into MongoDB and broadcast simultaneously over Socket.IO.
  5. Build the complete interactive Patient Dashboard in `apps/web/src/app/page.js`:
     - Persona selector dropdown (VP-01 through VP-06).
     - Simulator Control buttons (`Start`, `Pause`, `Resume`, `Stop`).
     - Real-time Recharts line chart streaming live glucose points with Target Zone overlay (70–180 mg/dL green band).
     - Big Metric Display: Current glucose (e.g. 142 mg/dL), colored status pill, trend arrow (`↑↑`, `↑`, `→`, `↓`, `↓↓`), and rate of change ($dG/dt$).
     - Single-click manual event injection buttons:
       * 🍕 Inject Meal Spike
       * 📉 Inject Hypo Drop
       * 🏃 Inject Workout
       * 🍭 Inject Rescue Carbs
       * 🔄 Reset Baseline
     - Connection indicator (Socket.IO Connected / Disconnected).
     - Persistent simulation disclaimer banner per ADR-007.
- **Acceptance Criteria:**
  1. MongoDB connects successfully with URI in `apps/api/.env`.
  2. Telemetry readings are persisted in MongoDB `GlucoseReadings` collection with compound index on `{ deviceId: 1, timestamp: -1 }`.
  3. Socket.IO connection is established between `apps/web` and `apps/api`.
  4. Dashboard at `http://localhost:3000` enables full interactive control of the simulator without terminal commands.
  5. Clicking "Start Simulation" starts the stream and Recharts graph updates live every tick.
  6. Clicking "Inject Hypo Drop" triggers rapid decline on graph; clicking "Inject Meal Spike" causes curve to rise.
  7. Unit/integration tests verify API endpoints and Mongoose models.
- **Expected Deliverables:**
  - `apps/api/.env` (with MongoDB credentials)
  - `apps/api/src/config/db.js`
  - `apps/api/src/models/glucoseReading.model.js`
  - `apps/api/src/sockets/cgmSocket.js`
  - `apps/api/src/routes/simulator.routes.js`
  - `apps/api/src/routes/cgm.routes.js`
  - `apps/api/src/server.js` (integrated with Socket.IO)
  - `apps/web/src/app/page.js` (complete live interactive dashboard)
  - `apps/web/src/components/GlucoseChart.jsx`
  - `apps/web/src/components/SimulatorControls.jsx`
  - `apps/web/src/components/MetricCards.jsx`
- **Verification Evidence:**
  - Tests pass for simulator and API routes.
  - Browser on `http://localhost:3000` shows live interactive chart moving when simulator is started.

---

### `TASK-M0-01`: Monorepo Workspace Initialization & Tooling Setup
- **Module:** M0 (Foundation / Infrastructure)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** None
- **Description:**  
  Initialize the single Git monorepo structure as approved in `docs/PROJECT_MASTER_PLAN.md`. Configure root package management, directory workspaces (`apps/web`, `apps/api`, `services/ai-engine`, `docs`, `infrastructure`), shared linting, formatting, environment variable templates (`.env.example`), and base README files.
- **Acceptance Criteria:**
  1. Monorepo folder hierarchy created exactly as:
     - `apps/web` (Next.js 14+ with Tailwind CSS)
     - `apps/api` (Node.js/Express)
     - `services/ai-engine` (Python virtualenv / requirements.txt)
     - `infrastructure` (Docker Compose / setup scripts)
     - `docs` (Architecture & project docs)
  2. Root `package.json` configured with npm/pnpm workspaces coordinating `apps/web` and `apps/api`.
  3. Base `services/ai-engine/pyproject.toml` or `requirements.txt` configured with FastAPI, Uvicorn, Scikit-learn, Pandas, and NumPy.
  4. Root `.gitignore` correctly excluding `node_modules`, `.next`, `__pycache__`, `.env`, and OS artifacts.
  5. Sample `.env.example` placed in `apps/api/`, `apps/web/`, and `services/ai-engine/`.
  6. Health-check endpoint stubbed in `apps/api` (`GET /health`) returning `{ status: "ok", service: "api" }`.
  7. Health-check endpoint stubbed in `services/ai-engine` (`GET /health`) returning `{ "status": "ok", "service": "ai-engine" }`.
  8. Base unit test run script configured and passing (`npm test` in api and web; `pytest` in ai-engine).
- **Expected Deliverables:**
  - Root `package.json`
  - `apps/api/package.json`, `apps/api/src/server.js`, `apps/api/.env.example`
  - `apps/web/package.json`, `apps/web/src/app/page.js` or `pages/`, `apps/web/.env.example`
  - `services/ai-engine/requirements.txt`, `services/ai-engine/main.py`, `services/ai-engine/.env.example`
  - `.gitignore`, `README.md`
- **Verification Evidence:**
  - `npm run lint` and `npm test` exit with code 0.
  - Manual curl/invoke of both `/health` endpoints succeeds.

---

### `TASK-M1-01`: Virtual CGM Simulator Engine with 6 Personas & Event Injection
- **Module:** M1 (Virtual CGM Simulator)
- **Status:** **`APPROVED`**
- **Assignee:** Developer AI
- **Dependencies:** None (Self-contained in `apps/api/src/simulator/`)
- **Description:**  
  Implement the Virtual CGM simulation engine emulating continuous interstitial glucose dynamics for 6 distinct clinical personas (VP-01 Healthy, VP-02 Well-Managed T1D, VP-03 Brittle T1D, VP-04 Type 2, VP-05 Pre-diabetes, VP-06 Athlete). Support dynamic manual event injection (Carb Meal Spike, Rapid Hypo Drop, Exercise Drawdown, Rescue Carbs, Reset to Normal), dual execution speeds (Demo: 3s/tick vs Real-time: 5m/tick), and an interactive terminal runner.
- **Acceptance Criteria:**
  1. 6 Virtual Patient Personas defined with distinct basal levels, noise tolerances, target bands, and recovery rates.
  2. Mathematical model computes continuous interstitial glucose:
     $$\text{Glucose}(t) = \text{Baseline} + \text{CircadianDrift}(t) + \text{ActiveEvents}(t) + \text{AR}(1)\text{ noise}$$
     clamped strictly within physiological limits ($40$ to $400$ mg/dL).
  3. Dynamic manual event injection system supporting:
     - `meal_spike`: Rapid carbohydrate influx peaking in 20–30 min ($+60$ to $+100$ mg/dL) with gradual clearance.
     - `hypo_drop`: Rapid descent ($<-2.5$ mg/dL/min) dropping below $70$ mg/dL down to $50–55$ mg/dL.
     - `exercise`: Muscle uptake drawdown ($-1.5$ mg/dL/min).
     - `rescue_carbs`: Fast-acting recovery curve.
     - `reset`: Smooth return to baseline.
  4. Telemetry output schema strictly formatted:
     ```json
     {
       "deviceId": "VIRTUAL_CGM_VP03",
       "userId": "usr_patient_03",
       "persona": "Brittle Type 1 (High Risk)",
       "glucose": 142,
       "unit": "mg/dL",
       "trend": "rising",
       "trendArrow": "↑",
       "rateOfChange": 1.4,
       "timestamp": "2026-11-15T11:15:00.000Z",
       "activeEvent": "meal_spike",
       "batteryLevel": 98,
       "source": "simulation"
     }
     ```
  5. Mandatory `"source": "simulation"` present in all readings.
  6. Controller class `SimulatorEngine` providing:
     - `start(personaId, options)`
     - `pause()`
     - `resume()`
     - `stop()`
     - `injectEvent(eventType)`
     - `setSpeed(intervalMs)`
     - `onReading(callback)`
  7. Terminal CLI runner (`apps/api/src/simulator/runner.js`) allowing user to pick a persona, start live simulation, and see streaming readings with trend arrows (↑↑, ↑, →, ↓, ↓↓).
  8. Comprehensive automated test suite validating physiological bounds, continuity, persona baselines, and event injection dynamics with zero NaN/null values.
- **Expected Deliverables:**
  - `apps/api/src/simulator/personas.js`
  - `apps/api/src/simulator/glucoseModel.js`
  - `apps/api/src/simulator/eventInjector.js`
  - `apps/api/src/simulator/simulatorEngine.js`
  - `apps/api/src/simulator/runner.js`
  - `apps/api/src/simulator/tests/simulator.test.js`
  - `apps/api/package.json`
- **Verification Evidence:**
  - `npm test` passes with 100% assertions satisfied.
  - Running `node apps/api/src/simulator/runner.js` produces continuous simulated telemetry ticks.

