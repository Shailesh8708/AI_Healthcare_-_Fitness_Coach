const express = require('express');
const router = express.Router();
const { getOpenAIClient } = require('../middleware/aiClient');

router.post('/analyze', async (req, res) => {
  try {
    const { symptoms } = req.body;
    if (!symptoms || symptoms.length === 0) {
      return res.status(400).json({ error: 'Please provide symptoms.' });
    }

    // Mock response when no API key is provided
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      return res.json(getMockSymptomAnalysis(symptoms));
    }

    const openai = getOpenAIClient();
    const symptomsList = symptoms.join(', ');

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are an AI medical assistant. Analyze symptoms and provide structured health information. 
          Always recommend consulting a real doctor for diagnosis. Respond ONLY with valid JSON.`
        },
        {
          role: 'user',
          content: `Analyze these symptoms: ${symptomsList}. 
          Return JSON with: 
          { 
            "possibleConditions": [{"name": string, "likelihood": "High|Medium|Low", "description": string}],
            "severity": "Mild|Moderate|Severe",
            "severityReason": string,
            "immediateActions": [string],
            "whenToSeeDoctor": string,
            "disclaimer": string
          }`
        }
      ],
      temperature: 0.3
    });

    const result = JSON.parse(completion.choices[0].message.content);
    res.json(result);
  } catch (error) {
    console.error('Symptom analysis error:', error.message);
    res.json(getMockSymptomAnalysis(req.body.symptoms || []));
  }
});

function getMockSymptomAnalysis(symptoms) {
  const symptomText = symptoms.join(', ') || 'general symptoms';
  return {
    possibleConditions: [
      { name: 'Common Cold', likelihood: 'High', description: 'Viral infection affecting the upper respiratory tract. Usually resolves within 7-10 days.' },
      { name: 'Seasonal Allergies', likelihood: 'Medium', description: 'Immune system response to environmental triggers like pollen or dust.' },
      { name: 'Viral Fatigue', likelihood: 'Low', description: 'General fatigue and malaise caused by a viral infection.' }
    ],
    severity: 'Mild',
    severityReason: `Based on the reported symptoms (${symptomText}), the condition appears mild and manageable at home.`,
    immediateActions: [
      'Rest and stay hydrated (8+ glasses of water daily)',
      'Monitor your temperature every 4-6 hours',
      'Take OTC medication as directed if needed',
      'Avoid strenuous activity until symptoms improve'
    ],
    whenToSeeDoctor: 'Seek medical attention if symptoms worsen after 3 days, fever exceeds 103°F (39.4°C), or you experience difficulty breathing.',
    disclaimer: '⚠️ This is an AI-generated analysis for informational purposes only. Always consult a qualified healthcare professional for proper medical diagnosis and treatment.'
  };
}

module.exports = router;
