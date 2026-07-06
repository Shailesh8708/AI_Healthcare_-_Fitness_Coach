const express = require('express');
const router = express.Router();
const { getOpenAIClient } = require('../middleware/aiClient');

router.post('/plan', async (req, res) => {
  try {
    const { goal, fitnessLevel, daysPerWeek, targetMuscles } = req.body;

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      return res.json(getMockWorkoutPlan(goal, fitnessLevel));
    }

    const openai = getOpenAIClient();
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are a certified personal trainer. Create detailed workout plans. Respond ONLY with valid JSON.' },
        {
          role: 'user',
          content: `Create a ${daysPerWeek}-day workout plan for: Goal: ${goal}, Level: ${fitnessLevel}, Target: ${targetMuscles || 'full body'}.
          Return JSON: {
            "weeklySchedule": [{"day": string, "focus": string, "exercises": [{"name": string, "sets": number, "reps": string, "rest": string, "muscleGroup": string, "posture": string, "benefits": [string], "precautions": [string], "calories": number}], "totalDuration": string}],
            "warmup": [string],
            "cooldown": [string],
            "progressionTips": [string]
          }`
        }
      ],
      temperature: 0.5
    });

    res.json(JSON.parse(completion.choices[0].message.content));
  } catch (error) {
    console.error('Workout plan error:', error.message);
    res.json(getMockWorkoutPlan(req.body.goal, req.body.fitnessLevel));
  }
});

function getMockWorkoutPlan(goal = 'muscle_gain', level = 'intermediate') {
  const days = [
    {
      day: 'Monday', focus: '💪 Chest & Triceps',
      exercises: [
        { name: 'Bench Press', sets: 4, reps: '8-10', rest: '90s', muscleGroup: 'Chest', posture: 'Lie flat on bench, grip slightly wider than shoulder-width, lower bar to mid-chest, press explosively upward. Keep feet flat on floor, back slightly arched.', benefits: ['Builds chest mass', 'Strengthens triceps', 'Improves pushing strength'], precautions: ['Always use a spotter', 'Do not bounce bar off chest', 'Keep wrists straight'], calories: 45 },
        { name: 'Push-ups', sets: 3, reps: '15-20', rest: '60s', muscleGroup: 'Chest', posture: 'Hands shoulder-width apart, body in straight line from head to heels, lower chest to floor, push back up.', benefits: ['No equipment needed', 'Builds functional strength', 'Core activation'], precautions: ['Avoid sagging hips', 'Keep core tight', 'Do not lock elbows'], calories: 30 },
        { name: 'Tricep Dips', sets: 3, reps: '12-15', rest: '60s', muscleGroup: 'Triceps', posture: 'Grip parallel bars, lower body until elbows are at 90°, press back up keeping torso upright.', benefits: ['Isolates triceps', 'Builds upper body strength', 'Improves dip strength'], precautions: ['Avoid going too deep', 'Keep shoulders down', 'Control the descent'], calories: 35 }
      ],
      totalDuration: '45-55 min'
    },
    {
      day: 'Tuesday', focus: '🦵 Legs & Glutes',
      exercises: [
        { name: 'Barbell Squat', sets: 4, reps: '8-12', rest: '120s', muscleGroup: 'Quadriceps, Glutes', posture: 'Bar on upper traps, feet shoulder-width apart, toes slightly out, squat until thighs parallel to floor, drive through heels to stand.', benefits: ['King of leg exercises', 'Releases growth hormone', 'Full lower body activation'], precautions: ['Keep knees over toes', 'Do not round lower back', 'Use safety bars in rack'], calories: 65 },
        { name: 'Romanian Deadlift', sets: 3, reps: '10-12', rest: '90s', muscleGroup: 'Hamstrings, Glutes', posture: 'Hold barbell at hip height, hinge at hips keeping back straight, lower bar along thighs until feel hamstring stretch, squeeze glutes to return.', benefits: ['Hamstring hypertrophy', 'Improves posterior chain', 'Great for glute development'], precautions: ['Never round the back', 'Keep bar close to body', 'Control the eccentric'], calories: 55 },
        { name: 'Leg Press', sets: 3, reps: '12-15', rest: '90s', muscleGroup: 'Quadriceps', posture: 'Sit in machine, feet hip-width on platform, lower sled until 90° knee bend, press back without locking knees.', benefits: ['Quad isolation', 'Safer for lower back', 'High volume capacity'], precautions: ['Do not lock knees at top', 'Keep lower back on pad', 'Control the weight'], calories: 50 }
      ],
      totalDuration: '50-60 min'
    },
    {
      day: 'Wednesday', focus: '🔄 Active Recovery / Core',
      exercises: [
        { name: 'Plank', sets: 3, reps: '45-60 sec', rest: '45s', muscleGroup: 'Core', posture: 'Forearms on floor, body in straight line, engage abs and glutes, breathe steadily.', benefits: ['Full core activation', 'Improves posture', 'No equipment needed'], precautions: ['Do not hold breath', 'Avoid raising hips', 'Stop if lower back hurts'], calories: 10 },
        { name: 'Russian Twists', sets: 3, reps: '20 total', rest: '45s', muscleGroup: 'Obliques', posture: 'Sit with knees bent, lean back 45°, hold weight, rotate torso side to side.', benefits: ['Oblique strength', 'Rotational power', 'Core stability'], precautions: ['Keep spine neutral', 'Do not rush', 'Control the rotation'], calories: 15 }
      ],
      totalDuration: '30-40 min'
    },
    {
      day: 'Thursday', focus: '🔙 Back & Biceps',
      exercises: [
        { name: 'Pull-ups', sets: 4, reps: '6-10', rest: '90s', muscleGroup: 'Lats, Biceps', posture: 'Grip bar wider than shoulders, hang fully, pull chest to bar, squeeze back at top, lower with control.', benefits: ['Best lat builder', 'Improves grip strength', 'Upper body V-taper'], precautions: ['Full range of motion', 'Avoid kipping if building strength', 'Warm up shoulders'], calories: 50 },
        { name: 'Barbell Row', sets: 4, reps: '8-10', rest: '90s', muscleGroup: 'Middle Back', posture: 'Hinge forward 45°, grip bar shoulder-width, pull to lower chest, squeeze shoulder blades, lower with control.', benefits: ['Back thickness', 'Posture improvement', 'Bicep activation'], precautions: ['Keep back flat', 'Do not use momentum', 'Engage core throughout'], calories: 55 },
        { name: 'Dumbbell Curl', sets: 3, reps: '12-15', rest: '60s', muscleGroup: 'Biceps', posture: 'Stand tall, curl dumbbells from hip to shoulder, squeeze bicep at top, lower slowly.', benefits: ['Bicep hypertrophy', 'Arm definition', 'Forearm strength'], precautions: ['Avoid swinging', 'Keep elbows at sides', 'Full extension at bottom'], calories: 25 }
      ],
      totalDuration: '50-60 min'
    },
    {
      day: 'Friday', focus: '🏋️ Shoulders & Abs',
      exercises: [
        { name: 'Overhead Press', sets: 4, reps: '8-10', rest: '90s', muscleGroup: 'Shoulders', posture: 'Stand with bar at shoulder height, grip slightly wider than shoulders, press overhead until arms lockout, lower to collarbone.', benefits: ['Full shoulder development', 'Core stability', 'Upper body strength'], precautions: ['Avoid excessive back arch', 'Warm up rotator cuff', 'Do not rush weight'], calories: 50 },
        { name: 'Lateral Raises', sets: 3, reps: '15-20', rest: '60s', muscleGroup: 'Side Deltoids', posture: 'Hold dumbbells at sides, raise arms to shoulder height with slight elbow bend, lower with control.', benefits: ['Shoulder width', 'Capped deltoid look', 'Improved shoulder health'], precautions: ['Use lighter weights', 'Do not shrug', 'Slight forward lean is okay'], calories: 20 }
      ],
      totalDuration: '45-55 min'
    }
  ];

  return {
    weeklySchedule: days,
    warmup: ['5 min light cardio (treadmill or jump rope)', 'Arm circles 30 sec each direction', 'Hip circles 30 sec each direction', 'Bodyweight squats 10 reps', 'Shoulder rolls 20 reps'],
    cooldown: ['Static quad stretch 30 sec each leg', 'Hamstring stretch 30 sec each leg', 'Chest doorway stretch 30 sec', 'Spinal twist 30 sec each side', 'Deep diaphragmatic breathing 2 min'],
    progressionTips: ['📈 Increase weight by 2.5-5% when you hit top of rep range', '📓 Keep a workout log to track progress', '😴 Sleep 7-9 hours for muscle recovery', '🥗 Consume protein within 30 min post-workout', '⏰ Be consistent — results come after 4-6 weeks']
  };
}

module.exports = router;
