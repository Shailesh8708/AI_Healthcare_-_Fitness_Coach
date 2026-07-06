const express = require('express');
const router = express.Router();
const { getOpenAIClient } = require('../middleware/aiClient');

router.post('/generate', async (req, res) => {
  try {
    const { wakeTime, sleepTime, workoutTime, goal, workDays } = req.body;

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      return res.json(getMockRoutine(wakeTime));
    }

    const openai = getOpenAIClient();
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are a wellness coach. Create detailed daily routines. Respond ONLY with valid JSON.' },
        {
          role: 'user',
          content: `Create a daily health routine for: Wake: ${wakeTime || '6:00 AM'}, Sleep: ${sleepTime || '10:00 PM'}, Workout: ${workoutTime || 'morning'}, Goal: ${goal || 'general fitness'}.
          Return JSON: {"routine": [{"time": string, "activity": string, "duration": string, "category": "sleep|morning|nutrition|workout|work|wellness|evening", "description": string, "tips": string}], "keyHabits": [string], "motivationalQuote": string}`
        }
      ],
      temperature: 0.6
    });

    res.json(JSON.parse(completion.choices[0].message.content));
  } catch (error) {
    console.error('Routine error:', error.message);
    res.json(getMockRoutine(req.body.wakeTime));
  }
});

function getMockRoutine(wakeTime = '6:00 AM') {
  return {
    routine: [
      { time: '5:45 AM', activity: '⏰ Wake Up & Hydrate', duration: '5 min', category: 'morning', description: 'Start with 500ml warm lemon water to kickstart metabolism.', tips: 'Keep water bottle by your bed the night before.' },
      { time: '6:00 AM', activity: '🧘 Morning Meditation', duration: '10 min', category: 'wellness', description: 'Mindfulness breathing to set a positive tone for the day.', tips: 'Use apps like Headspace or Calm for guided sessions.' },
      { time: '6:15 AM', activity: '🏃 Morning Run / Cardio', duration: '30 min', category: 'workout', description: 'Light 3-5 km jog or 30 min brisk walk to boost metabolism.', tips: 'Maintain conversational pace — you should be able to talk.' },
      { time: '7:00 AM', activity: '🚿 Shower & Freshen Up', duration: '20 min', category: 'morning', description: 'Cold shower increases alertness and improves circulation.', tips: 'End with 30-60 sec cold water for energy boost.' },
      { time: '7:30 AM', activity: '🥣 Breakfast', duration: '20 min', category: 'nutrition', description: 'High-protein breakfast: eggs, oats, or protein smoothie.', tips: 'Eat within 1 hour of waking to fuel your body.' },
      { time: '8:00 AM', activity: '📚 Study / Work', duration: '3 hrs', category: 'work', description: 'Deep work block — tackle most important tasks first.', tips: 'Use Pomodoro technique: 25 min focus, 5 min break.' },
      { time: '11:00 AM', activity: '🍎 Mid-Morning Snack', duration: '10 min', category: 'nutrition', description: 'Fruit + handful of nuts or Greek yogurt to maintain energy.', tips: 'Avoid sugary snacks that cause energy crashes.' },
      { time: '1:00 PM', activity: '🍽️ Lunch', duration: '30 min', category: 'nutrition', description: 'Balanced meal: protein + complex carbs + vegetables.', tips: 'Eat away from screens to avoid overeating.' },
      { time: '1:30 PM', activity: '🚶 Post-Lunch Walk', duration: '15 min', category: 'wellness', description: 'Light walk improves digestion and prevents afternoon slump.', tips: 'Even 10 min walk lowers blood sugar after meals.' },
      { time: '2:00 PM', activity: '💼 Work / Study', duration: '3 hrs', category: 'work', description: 'Afternoon deep work block with regular breaks.', tips: 'Drink water consistently — aim for sips every 30 min.' },
      { time: '5:00 PM', activity: '🏋️ Strength Training', duration: '60 min', category: 'workout', description: 'Main workout session: compound lifts + isolation exercises.', tips: 'Track weights and reps to ensure progressive overload.' },
      { time: '6:15 PM', activity: '🥤 Post-Workout Nutrition', duration: '15 min', category: 'nutrition', description: 'Protein shake or high-protein meal within 30 min of workout.', tips: '20-40g protein + fast carbs is ideal post-workout.' },
      { time: '7:00 PM', activity: '🍲 Dinner', duration: '30 min', category: 'nutrition', description: 'Light dinner: lean protein + vegetables, lower in carbs.', tips: 'Avoid heavy meals within 2-3 hours of bedtime.' },
      { time: '8:00 PM', activity: '📖 Evening Learning', duration: '45 min', category: 'wellness', description: 'Read, watch educational content, or practice a skill.', tips: 'Replace doom-scrolling with something productive.' },
      { time: '9:00 PM', activity: '📵 Digital Detox', duration: '30 min', category: 'wellness', description: 'Put away screens to allow melatonin production.', tips: 'Blue light blocking glasses can help if screen use is needed.' },
      { time: '9:30 PM', activity: '🧘 Evening Stretch / Yoga', duration: '20 min', category: 'wellness', description: 'Gentle stretching to release muscle tension from day.', tips: 'Focus on hip flexors, hamstrings, and upper back.' },
      { time: '10:00 PM', activity: '😴 Sleep', duration: '7-8 hrs', category: 'sleep', description: 'Prioritize 7-9 hours for optimal recovery and hormonal balance.', tips: 'Keep room cool (65-68°F) and dark for best sleep quality.' }
    ],
    keyHabits: [
      '💧 Drink 8-10 glasses of water daily',
      '🚶 10,000 steps per day minimum',
      '📱 Limit social media to 1 hour daily',
      '🥗 Eat vegetables with every meal',
      '🙏 Practice gratitude journaling daily',
      '😴 Consistent sleep/wake time every day'
    ],
    motivationalQuote: '"The secret of your future is hidden in your daily routine." — Mike Murdock'
  };
}

module.exports = router;
