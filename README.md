# AI Healthcare & Fitness Coach 🏋️‍♂️💊✨

An ultra-futuristic, immersive 3D AI-powered healthcare and fitness platform built with **React**, **Three.js (WebGL)**, **Node.js (Express)**, and **OpenAI**. 

The platform combines real-time 3D biomechanics, an interactive holographic wellness companion, intelligent clinical symptom triage, precision nutrition analysis, and customizable workout programs (including **Height Growth & Spinal Decompression**, **Powerlifting**, and **Targeted Muscle Isolation**).

---

## 🌟 Key Features & Visual Innovations

### 1. 🧬 Energetic Holographic Landing Experience
- **Bio-Energy Humanoid Hologram**: Features a luminous human body with flowing neural filaments and meridian pathways illustrating bio-energy and vital flow.
- **Cinematic WebGL Pod Scanner**: Alternate 3D biometric checkup chamber with rotating calibration compass, laser emitter pylons, overhead sensor arch, and a live vertical sweeping laser beam scanning bodily systems in real time.

### 2. 🏃‍♂️ Streamlined Workout & Biomechanics Guide
- **Simple, Fast & Lightweight Form Guides**: Clear step-by-step posture execution, joint alignment cues, target muscle groups, and injury prevention precautions for every movement.
- **Biomechanical Technique for Compound & Isolation Movements**:
  - **Squats**: Deep hip hinge, knee tracking, and thoracic stabilization.
  - **Competition Bench Press**: Horizontal pressing path, elbow flare control, and pectoral squeeze.
  - **Bar Hanging (Height & Spine)**: Decompressive dead hang with intervertebral disc elongation.
  - **Cobra Pose**: Anterior spinal extension with pelvic anchoring for postural height restoration.
  - **Conventional Deadlifts**: Floor-to-lockout posterior chain drive.
  - **Overhead Military Press**: Bar clearance around the head and full vertical lockout.
  - **Pull-ups, Lunges, Bicep Curls & Planks**.
- **Live Workout Mode**: Interactive stopwatch, set-by-set checkoffs, 60s rest countdown timer, and celebration confetti.

### 3. 🏋️ Specialized Workout Programs & Intensities
- **6 Advanced Programs**:
  1. 🦒 **Height Increase & Spinal Decompression**: Hanging traction, Cobra extensions, Cat-Cow stretches, and Pelvic bridges to alleviate disc compression and optimize natural standing height.
  2. 🏋️ **Raw Strength & Powerlifting**: 5x5 compound force routines (Heavy Squats, Competition Bench, Deadlifts, Overhead Military Press).
  3. 💪 **Muscle Hypertrophy & Bodybuilding**: High mechanical tension volume for maximum muscle growth.
  4. 🤸 **Calisthenics & Bodyweight Mastery**: Progressive bodyweight leverage, pull-ups, and core levers.
  5. 🔥 **HIIT & Metabolic Fat Shred**: High-density interval training for rapid caloric deficit.
  6. 📐 **Posture Correction & Spine Alignment**: Reversing forward head posture and anterior pelvic tilt.
- **4 Intensity Levels**: Level 1 (Gentle / Low-Impact), Level 2 (Moderate Hypertrophy), Level 3 (High Intensity Beast Mode), Level 4 (Olympian Max Load).
- **Targeted Muscle Isolation Filters**: Full Body, Height & Spine, Chest & Pectorals, Back & Lats, Arms, Quads, Hamstrings, Core & Abs, Shoulders & Trapezius.

### 4. 🩺 Comprehensive Symptom Checker & Clinical Triage
- **Extensive Multi-System Symptoms Database**: Covers all general illnesses and physiological systems (Respiratory, Digestive, Cardiovascular, Neurological, Musculoskeletal, Skin/Allergies, Urinary, Systemic/Infection, and Sleep/Mental).
- **Manual Symptom Typing**: Full manual text input allowing users to type any custom symptom with instant auto-suggestion and 1-click addition.
- **Streamlined System Selector**: Simplified physiological category tabs with instant 1-click multi-symptom selection (no heavy 3D character overhead).
- **Safety-First Emergency Triage**: Detects critical red-flag symptoms and provides immediate urgent-care guidance (911 / 112 / 999).
- **Assessment History & Print Support**: Review previous assessments or generate a clean, printable clinical summary for medical consultations.

### 5. 🥗 Precision Nutrition & Calorie Tracker
- **3D Macronutrient Orb**: Interactive WebGL sphere visualizing daily protein, carbohydrates, and fats balance.
- **AI Meal Estimation**: Describe meals in natural language (e.g., *"2 poached eggs, avocado toast, and black coffee"*) for instant automated caloric and macronutrient breakdowns.
- **Food Diary & Water Intake Tracker**: Quick-log buttons and daily hydration goals.

### 6. 🥑 7-Day AI Diet Planner
- Goal-based weekly meal plans (Muscle Gain, Fat Loss, Endurance, Maintenance) with automated grocery shopping list generation.

### 7. ⏰ Circadian Routine & Daily Bio-Sync
- Chronobiological timeline organizing hydration, nutrition, deep work, workouts, and sleep cycles.

### 8. 📋 Doctor Directory & Appointment Booking
- Browse specialist profiles, request simulated appointments with direct email/phone links, and download calendar `.ics` invites.

### 9. 🤖 FitAI Health Assistant
- Context-aware chatbot connected to your real-time profile biomarkers and activity history, powered by OpenAI GPT-3.5 with intelligent offline fallbacks.

---

## 🛠️ Tech Stack

```
Frontend:   React 18 (Vite) + Three.js (WebGL) + Tailwind CSS + Canvas Confetti + Chart.js + React Icons
Backend:    Node.js + Express.js + Nodemailer
AI:         OpenAI GPT-3.5 (Diet, Workout, Chat, Symptom Triage with graceful offline mock fallbacks)
Nutrition:  Nutritionix API / AI Estimation / Open Food Facts
Storage:    localStorage (Client-Side Persistence with AppContext store)
Resilience: ErrorBoundary architecture preventing render failures
```

---

## 📁 Project Structure

```
AI_Healthcare_-_Fitness_Coach/
├── backend/
│   ├── middleware/
│   │   └── aiClient.js
│   ├── routes/
│   │   ├── symptoms.js          # Symptom assessment & emergency red-flag triage
│   │   ├── diet.js              # 7-day personalized meal planner
│   │   ├── workout.js           # Biomechanical routines (Height, Strength, Hypertrophy)
│   │   ├── chat.js              # Context-aware health assistant chatbot
│   │   ├── nutrition.js         # Nutritionix API & AI natural language estimator
│   │   ├── routine.js           # Circadian timeline generation
│   │   └── appointments.js      # Doctor booking & email notification workflow
│   ├── server.js                # Express API server (port 5000)
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── assets/              # Local high-speed media (energy-body-hologram.mp4, poster.jpg)
│   ├── src/
│   │   ├── components/
│   │   │   ├── 3d/
│   │   │   │   ├── BioEnergyHoloScan.jsx    # Pure looping energetic body hologram
│   │   │   │   ├── HoloFitnessScanner3D.jsx # 3D scanner machine pod checkup
│   │   │   │   ├── ExerciseIndividual3D.jsx # 3D articulated athlete demonstrating exercises
│   │   │   │   ├── InteractiveBody3D.jsx    # 3D anatomical model for symptom triage
│   │   │   │   └── Nutrition3DVisualizer.jsx# 3D macronutrient energy sphere
│   │   │   ├── Hero.jsx                     # Command center dashboard & hero visual
│   │   │   ├── WorkoutPlanner.jsx           # 3D workout planner with live session mode
│   │   │   ├── SymptomAnalyzer.jsx          # 3D symptom checker & emergency alerts
│   │   │   ├── CalorieTracker.jsx           # Nutrition counter & AI meal estimator
│   │   │   ├── DietPlanner.jsx              # 7-day diet planner & grocery generator
│   │   │   ├── RoutinePlanner.jsx           # Circadian timeline manager
│   │   │   ├── AppointmentManager.jsx       # Doctor appointment booking & .ics export
│   │   │   ├── HabitsDashboard.jsx          # Habit streak tracking
│   │   │   ├── ChatBot.jsx                  # AI health assistant interface
│   │   │   ├── Sidebar.jsx                  # Glassmorphic cyber navigation
│   │   │   └── ErrorBoundary.jsx            # Resilient React error boundary
│   │   ├── context/
│   │   │   └── AppContext.jsx               # Central unified state store & local persistence
│   │   ├── utils/
│   │   │   └── calculations.js              # BMI, BMR (Mifflin-St Jeor), TDEE formulas
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css                        # Cyber-aurora gradients & glassmorphism
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

---

## ⚙️ Setup & Execution Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### Step 1: Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2: Configure Environment Variables (Optional)

In `backend/.env` (optional — all endpoints include intelligent offline mock fallbacks if keys are omitted):

```env
PORT=5000
OPENAI_API_KEY=your_openai_api_key_here
NUTRITIONIX_APP_ID=your_nutritionix_app_id
NUTRITIONIX_API_KEY=your_nutritionix_api_key
```

### Step 3: Start the Application

#### Terminal 1 — Start the Backend API (Port 5000):
```bash
cd backend
npm start
```
*Backend runs on `http://localhost:5000`.*

#### Terminal 2 — Start the Frontend (Port 5173):
```bash
cd frontend
npm run dev
```
*Frontend runs on `http://localhost:5173` with instant Hot Module Replacement (HMR).*

---

## 🎨 Design System & Color Palette

| Token | Color | Hex Code | Purpose |
|-------|-------|----------|---------|
| **Solar Orange** | Vibrant Orange | `#ff5722` / `#ff6b35` | Energy, strength, primary CTAs |
| **Sunset Coral** | Coral Pink | `#ff2a6d` | Wellness highlights, vital indicators |
| **Neon Emerald** | Mint / Cyan | `#00f5d4` / `#10b981` | Recovery, hydration, completed sets |
| **Radiant Amber** | Warm Gold | `#ffb703` / `#f59e0b` | Nutrition, milestones, spine elongation |
| **Electric Indigo** | Royal Purple | `#6366f1` / `#7209b7` | AI diagnostics, neural algorithms |
| **Cyber Navy** | Dark Slate | `#0b0914` / `#0f172a` | Deep backdrop for glowing 3D canvases |

---

## 📊 Clinical Health Formulas

- **Body Mass Index (BMI)**: $\text{BMI} = \frac{\text{weight (kg)}}{(\text{height (m)})^2}$
- **Basal Metabolic Rate (BMR - Mifflin-St Jeor)**:
  - $\text{BMR}_{\text{male}} = 10 \times \text{weight (kg)} + 6.25 \times \text{height (cm)} - 5 \times \text{age} + 5$
  - $\text{BMR}_{\text{female}} = 10 \times \text{weight (kg)} + 6.25 \times \text{height (cm)} - 5 \times \text{age} - 161$
- **Total Daily Energy Expenditure (TDEE)**: $\text{TDEE} = \text{BMR} \times \text{Activity Multiplier}$

---

## 🛡️ Medical Disclaimer

*This application is an educational and lifestyle wellness tool designed to assist with personal fitness, nutrition planning, and health tracking. It is **not** a diagnostic medical device and should not replace professional medical advice, diagnosis, or clinical treatment. If experiencing emergency symptoms (e.g., severe chest pain, shortness of breath, loss of consciousness), seek immediate emergency medical care.*

---

Made with ❤️ using **React** + **Three.js** + **Node.js** + **OpenAI**