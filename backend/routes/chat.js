const express = require('express');
const router = express.Router();
const { getOpenAIClient } = require('../middleware/aiClient');

const conversationHistory = new Map();

const emergencyKeywords = [
  'chest pain', 'heart attack', 'cant breathe', "can't breathe", 'trouble breathing',
  'severe bleeding', 'stroke', 'numbness on one side', 'suicidal', 'overdose',
  'anaphylaxis', 'loss of consciousness', 'passed out', 'coughing blood'
];

router.post('/message', async (req, res) => {
  try {
    const { message, sessionId, userContext } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required.' });

    const sid = sessionId || 'default';
    const lowerMsg = message.toLowerCase();

    // Emergency Detection
    const isEmergency = emergencyKeywords.some(keyword => lowerMsg.includes(keyword));
    if (isEmergency) {
      return res.json({
        isEmergency: true,
        reply: `🚨 **URGENT MEDICAL ALERT**: The symptoms or situation you described may indicate a medical emergency.\n\n⚠️ **Please seek immediate emergency medical care or call your local emergency service (e.g., 911, 112, or 999) without delay.** Do not rely on an AI wellness coach for urgent medical treatment or acute conditions.`,
        suggestions: [
          'Call Local Emergency (911 / 112)',
          'Find Nearest Emergency Room',
          'Contact Emergency Contacts'
        ]
      });
    }

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      return res.json(getMockResponse(message, userContext));
    }

    const openai = getOpenAIClient();
    if (!conversationHistory.has(sid)) {
      let systemContent = `You are FitAI HealthBot, a futuristic, empathetic AI healthcare and wellness companion.
You assist with:
- Fitness training and exercise biomechanics
- Nutrition, hydration, and evidence-based meal plans
- Daily routine consistency and habit optimization
- Symptom explanations (always providing clear disclaimers to consult a licensed medical clinician)
- Recovery, sleep hygiene, and stress management

Be inspiring, supportive, professional, and practical. Keep responses concise (under 160 words) and use tasteful emojis.`;

      if (userContext) {
        systemContent += `\nUser's authorized profile context:
- Name: ${userContext.name || 'Friend'}
- Goal: ${userContext.goal || 'General Fitness'}
- Target Calories: ${userContext.targetCalories || 2000} kcal (Consumed today: ${userContext.consumedCalories || 0} kcal, Water: ${userContext.waterIntake || 0} ml)
- Active Workout Focus: ${userContext.workoutFocus || 'Balanced Training'}`;
      }

      conversationHistory.set(sid, [{ role: 'system', content: systemContent }]);
    }

    const history = conversationHistory.get(sid);
    history.push({ role: 'user', content: message });

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: history.slice(-10),
      temperature: 0.7,
      max_tokens: 300
    });

    const reply = completion.choices[0].message.content;
    history.push({ role: 'assistant', content: reply });

    res.json({
      reply,
      suggestions: getSuggestions(message)
    });
  } catch (error) {
    console.error('Chat error:', error.message);
    res.json(getMockResponse(req.body.message, req.body.userContext));
  }
});

router.delete('/session/:sessionId', (req, res) => {
  conversationHistory.delete(req.params.sessionId);
  res.json({ success: true });
});

function getMockResponse(message, context) {
  const msg = message.toLowerCase();
  let reply = '';
  const name = context?.name || 'there';
  const goal = context?.goal || 'fitness';
  const remainingCals = (context?.targetCalories || 2000) - (context?.consumedCalories || 0);

  if (msg.includes('weight') || msg.includes('fat') || msg.includes('loss')) {
    reply = `🏃 Hey ${name}! For sustainable fat loss aligned with your ${goal} target, maintain a steady 300-500 calorie deficit. Today you have approximately ${Math.max(0, remainingCals)} kcal remaining. Pair moderate cardio with resistance training to preserve lean muscle tissue and drink plenty of water!`;
  } else if (msg.includes('muscle') || msg.includes('gain') || msg.includes('bulk') || msg.includes('strength')) {
    reply = `💪 For hypertrophy and strength, progressive overload is essential. Aim for 1.6-2.2g of protein per kg of bodyweight, train each muscle group with 10-20 weekly sets, and prioritize 7-9 hours of restful sleep for testosterone and growth hormone recovery.`;
  } else if (msg.includes('protein') || msg.includes('diet') || msg.includes('food') || msg.includes('snack')) {
    reply = `🥗 High-protein nutritional staples include skinless chicken, eggs, Greek yogurt, lentils, tofu, and salmon. For a quick post-workout boost, try 30g whey protein with a banana and almond milk to quickly replenish glycogen and trigger muscle protein synthesis!`;
  } else if (msg.includes('sleep') || msg.includes('rest') || msg.includes('recovery')) {
    reply = `😴 High-quality sleep boosts recovery by up to 40%! Keep your room cool (65-68°F / 18-20°C), dim blue light screens 45 minutes before bedtime, and maintain a consistent sleep schedule to synchronize your circadian rhythm.`;
  } else if (msg.includes('summary') || msg.includes('progress') || msg.includes('today')) {
    reply = `📊 Here's your snapshot today, ${name}:\n- Logged Calories: ${context?.consumedCalories || 0} / ${context?.targetCalories || 2000} kcal (${remainingCals > 0 ? remainingCals + ' kcal left' : 'target reached'})\n- Water Intake: ${context?.waterIntake || 0} ml\n- Goal: ${goal.replace('_', ' ')}\nYou're making solid progress—keep this momentum going!`;
  } else if (msg.includes('headache') || msg.includes('pain') || msg.includes('fever') || msg.includes('sick')) {
    reply = `🏥 I hear you're feeling discomfort. For headaches or fatigue: hydrate with electrolytes, rest in a quiet dim room, and check if you've eaten recently. If symptoms persist beyond 2-3 days or fever exceeds 102°F (38.9°C), please book a consultation with your physician.`;
  } else {
    reply = `👋 Hello ${name}! I'm FitAI HealthBot, your intelligent wellness companion. I can help optimize your workout routines, recommend balanced meals, explain symptoms, or summarize today's calories and habits. How can I assist you right now? 🚀`;
  }

  return {
    reply,
    suggestions: getSuggestions(message)
  };
}

function getSuggestions(message) {
  const msg = message.toLowerCase();
  if (msg.includes('workout') || msg.includes('exercise')) {
    return ['What muscles should I target today?', 'How long should rest intervals be?', 'Give me a 5-minute warm-up'];
  }
  if (msg.includes('diet') || msg.includes('eat') || msg.includes('food')) {
    return ['Suggest a high-protein dinner', 'How do I calculate my macros?', 'Is creatine safe for daily use?'];
  }
  return ['Summarize my wellness progress', 'What should I eat today?', 'Recommend a quick workout', 'How to improve sleep quality?'];
}

module.exports = router;
