const express = require('express');
const router = express.Router();
const { getOpenAIClient } = require('../middleware/aiClient');

const conversationHistory = new Map();

router.post('/message', async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required.' });

    const sid = sessionId || 'default';

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      return res.json(getMockResponse(message));
    }

    const openai = getOpenAIClient();
    if (!conversationHistory.has(sid)) {
      conversationHistory.set(sid, [
        {
          role: 'system',
          content: `You are HealthBot, an AI healthcare and fitness assistant. You help users with:
          - General health questions and wellness advice
          - Fitness and exercise guidance  
          - Nutrition and diet questions
          - Symptom information (always advising to consult a doctor)
          - Mental wellness tips
          Be friendly, supportive, and always recommend professional medical consultation for serious concerns.
          Keep responses concise (under 150 words) and use relevant emojis.`
        }
      ]);
    }

    const history = conversationHistory.get(sid);
    history.push({ role: 'user', content: message });

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: history.slice(-10), // keep last 10 messages
      temperature: 0.7,
      max_tokens: 250
    });

    const reply = completion.choices[0].message.content;
    history.push({ role: 'assistant', content: reply });

    res.json({
      reply,
      suggestions: getSuggestions(message)
    });
  } catch (error) {
    console.error('Chat error:', error.message);
    res.json(getMockResponse(req.body.message));
  }
});

router.delete('/session/:sessionId', (req, res) => {
  conversationHistory.delete(req.params.sessionId);
  res.json({ success: true });
});

function getMockResponse(message) {
  const msg = message.toLowerCase();
  let reply = '';

  if (msg.includes('weight') || msg.includes('fat') || msg.includes('loss')) {
    reply = '🏃 For weight loss, aim for a 300-500 calorie deficit daily. Combine cardio 3-4x/week with strength training, focus on high-protein foods, and stay hydrated. Consistency over 8-12 weeks shows visible results! Would you like a specific meal or workout plan?';
  } else if (msg.includes('muscle') || msg.includes('gain') || msg.includes('bulk')) {
    reply = '💪 For muscle gain, focus on progressive overload in the gym, eat in a slight calorie surplus (200-300 cal), and prioritize protein (1.6-2.2g per kg bodyweight). Sleep 7-9 hours for optimal muscle recovery. Compound lifts like squats, deadlifts, and bench press are your best friends!';
  } else if (msg.includes('protein') || msg.includes('diet') || msg.includes('food')) {
    reply = '🥗 Great nutrition is 80% of results! Focus on lean proteins (chicken, eggs, fish, legumes), complex carbs (oats, brown rice, sweet potato), healthy fats (avocado, nuts, olive oil), and plenty of vegetables. Aim for 5-6 small meals to keep metabolism high!';
  } else if (msg.includes('sleep') || msg.includes('rest') || msg.includes('recovery')) {
    reply = '😴 Sleep is when your body repairs and builds muscle! Aim for 7-9 hours. Try: consistent sleep/wake time, cool dark room (65-68°F), no screens 1 hour before bed, and magnesium supplement can help. Recovery is as important as the workout itself!';
  } else if (msg.includes('headache') || msg.includes('pain') || msg.includes('fever') || msg.includes('sick')) {
    reply = '🏥 I hear you\'re not feeling well. For headaches: stay hydrated, rest, and try over-the-counter pain relief if appropriate. For fever above 103°F or persistent symptoms, please consult a doctor immediately. Your health is the priority! Would you like tips on boosting your immune system?';
  } else {
    reply = '👋 I\'m HealthBot, your AI health & fitness coach! I can help you with workout plans, diet advice, calorie tracking, symptom guidance, and general wellness tips. What would you like to work on today? 💪🥗😴';
  }

  return {
    reply,
    suggestions: getSuggestions(message)
  };
}

function getSuggestions(message) {
  const msg = message.toLowerCase();
  if (msg.includes('workout') || msg.includes('exercise')) {
    return ['What muscles should I target?', 'How many days per week?', 'Best exercises for beginners?'];
  }
  if (msg.includes('diet') || msg.includes('eat') || msg.includes('food')) {
    return ['What should I eat for breakfast?', 'High protein snacks?', 'Foods to avoid?'];
  }
  return ['Show me a workout plan', 'Calculate my BMI', 'What should I eat today?', 'How much water should I drink?'];
}

module.exports = router;
