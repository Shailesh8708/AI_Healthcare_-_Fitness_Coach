# AI Healthcare & Fitness Coach 🏋️‍♂️💊

A full-stack AI-powered healthcare and fitness application built with React, Node.js, IBM Watsonx.ai, and OpenAI.

## 🚀 Features

- 🩺 **Symptom Analyzer** — AI-powered health assessment with severity ratings
- 🔥 **Calorie Counter** — Real-time nutrition tracking with macro charts
- 🥗 **AI Diet Planner** — Personalized 7-day meal plans based on your goals
- 🏋️ **Workout Planner** — Weekly workout with postures, benefits & precautions
- 📅 **Daily Routine** — Full-day schedule optimized for your goals
- 🤖 **HealthBot Chat** — Conversational AI health & fitness assistant
- 📋 **Appointments** — Doctor appointment tracker & manager
- ✅ **Habits Dashboard** — Daily habit tracking with progress charts

## 🛠️ Tech Stack

```
Frontend:  React (Vite) + Tailwind CSS + Framer Motion + Chart.js
Backend:   Node.js + Express.js
AI:        OpenAI GPT-3.5 (diet, workout, chat, symptoms)
Nutrition: Nutritionix API / Open Food Facts (fallback)
Storage:   localStorage (client-side persistence)
```

## 📁 Project Structure

```
AI_Healthcare_&_Fitness_Coach/
├── backend/
│   ├── middleware/
│   │   └── aiClient.js
│   ├── routes/
│   │   ├── symptoms.js
│   │   ├── diet.js
│   │   ├── workout.js
│   │   ├── chat.js
│   │   ├── nutrition.js
│   │   └── routine.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── SymptomAnalyzer.jsx
│   │   │   ├── CalorieTracker.jsx
│   │   │   ├── DietPlanner.jsx
│   │   │   ├── WorkoutPlanner.jsx
│   │   │   ├── RoutinePlanner.jsx
│   │   │   ├── ChatBot.jsx
│   │   │   ├── AppointmentManager.jsx
│   │   │   └── HabitsDashboard.jsx
│   │   ├── hooks/
│   │   │   ├── useLocalStorage.js
│   │   │   └── useApi.js
│   │   ├── utils/
│   │   │   └── calculations.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── .env.example
└── README.md
```

## ⚙️ Setup Instructions

### 1. Clone & Install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

```bash
# In the backend directory, create .env from .env.example
cp ../.env.example backend/.env
# Edit backend/.env with your API keys
```

### 3. Run the Application

```bash
# Terminal 1 — Start Backend (port 5000)
cd backend
npm run dev

# Terminal 2 — Start Frontend (port 5173)
cd frontend
npm run dev
```

### 4. Open in Browser
Navigate to **http://localhost:5173** 🎉

## 🔑 API Keys (Optional — app works with mock data without them)

| API | Purpose | Get It |
|-----|---------|--------|
| `OPENAI_API_KEY` | Diet plans, workouts, chat, symptom analysis | [platform.openai.com](https://platform.openai.com) |
| `NUTRITIONIX_APP_ID` + `NUTRITIONIX_API_KEY` | Accurate nutrition data | [developer.nutritionix.com](https://developer.nutritionix.com) |

> **Note:** The app works fully without API keys using intelligent mock data. Add keys for live AI responses.

## 📊 BMI / BMR / TDEE Calculations

The app includes health calculators:
- **BMI** = weight(kg) / height(m)²
- **BMR** (Mifflin-St Jeor) = 10×weight + 6.25×height - 5×age + 5 (men)
- **TDEE** = BMR × Activity Factor

## 🎨 Color Palette

| Color | Hex | Use |
|-------|-----|-----|
| Navy Background | `#0f172a` | App background |
| Electric Blue | `#3b82f6` | Primary actions |
| Neon Green | `#22c55e` | Success / fitness |
| Warm Orange | `#f97316` | Calories / energy |
| Purple | `#8b5cf6` | Wellness / meditation |

---
Made with ❤️ using IBM Bob + React + OpenAI


To Run This Project, 
In terminal 1 :
firstly install all dependencies : "cd backend" and then type "npm install"
 then type "cd ..\frontend" and then type "npm install"
type "cd backend" and then "node server.js"

In terminal 2 :
type "cd frontend" and then "node node_modules/vite/bin/vite.js"