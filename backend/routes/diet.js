const express = require('express');
const router = express.Router();
const { getOpenAIClient } = require('../middleware/aiClient');

router.post('/plan', async (req, res) => {
  try {
    const { age, weight, height, goal, activityLevel, dietPreference } = req.body;

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      return res.json(getMockDietPlan(goal));
    }

    const openai = getOpenAIClient();
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a certified nutritionist. Create detailed 7-day meal plans. Respond ONLY with valid JSON.'
        },
        {
          role: 'user',
          content: `Create a 7-day meal plan for: Age: ${age}, Weight: ${weight}kg, Height: ${height}cm, Goal: ${goal}, Activity: ${activityLevel}, Diet: ${dietPreference || 'No restriction'}.
          Return JSON: {
            "dailyCalories": number,
            "macros": {"protein": number, "carbs": number, "fats": number},
            "weekPlan": [{"day": string, "meals": [{"type": string, "name": string, "calories": number, "protein": number, "items": [string], "time": string}]}],
            "tips": [string],
            "supplementSuggestions": [string]
          }`
        }
      ],
      temperature: 0.5
    });

    const result = JSON.parse(completion.choices[0].message.content);
    res.json(result);
  } catch (error) {
    console.error('Diet plan error:', error.message);
    res.json(getMockDietPlan(req.body.goal));
  }
});

function getMockDietPlan(goal = 'muscle_gain') {
  const isLoss = goal === 'weight_loss';
  const calories = isLoss ? 1800 : 2800;
  const protein = isLoss ? 150 : 180;
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  return {
    dailyCalories: calories,
    macros: { protein, carbs: isLoss ? 150 : 280, fats: isLoss ? 60 : 80 },
    weekPlan: days.map((day, i) => ({
      day,
      meals: [
        { type: 'Breakfast', name: i % 2 === 0 ? 'Oats & Banana Protein Bowl' : 'Eggs & Whole Wheat Toast', calories: Math.round(calories * 0.25), protein: Math.round(protein * 0.25), items: ['Oats 80g', 'Banana 1 medium', 'Whey protein 30g', 'Almond milk 200ml'], time: '7:00 AM' },
        { type: 'Lunch', name: i % 2 === 0 ? 'Grilled Chicken Rice Bowl' : 'Salmon & Quinoa', calories: Math.round(calories * 0.35), protein: Math.round(protein * 0.35), items: ['Chicken breast 150g', 'Brown rice 100g', 'Broccoli 100g', 'Olive oil 1 tbsp'], time: '1:00 PM' },
        { type: 'Dinner', name: i % 2 === 0 ? 'Turkey & Sweet Potato' : 'Paneer & Vegetable Curry', calories: Math.round(calories * 0.30), protein: Math.round(protein * 0.30), items: ['Turkey/Paneer 120g', 'Sweet potato 150g', 'Spinach salad', 'Greek yogurt 100g'], time: '7:00 PM' },
        { type: 'Snack', name: 'Protein Smoothie', calories: Math.round(calories * 0.10), protein: Math.round(protein * 0.10), items: ['Whey protein 25g', 'Milk 250ml', 'Peanut butter 1 tbsp'], time: '4:00 PM' }
      ]
    })),
    tips: [
      '💧 Drink at least 3-4 liters of water daily',
      '🕐 Eat every 3-4 hours to keep metabolism active',
      '🥦 Include vegetables in at least 2 meals per day',
      '🚫 Avoid processed foods and excessive sugar',
      '😴 Get 7-9 hours of sleep for optimal recovery'
    ],
    supplementSuggestions: ['Whey Protein (post-workout)', 'Creatine Monohydrate (5g/day)', 'Vitamin D3 (2000 IU/day)', 'Omega-3 Fish Oil (2g/day)', 'Multivitamin (daily)']
  };
}

module.exports = router;
