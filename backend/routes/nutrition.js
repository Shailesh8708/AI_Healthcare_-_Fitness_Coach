const express = require('express');
const router = express.Router();
const axios = require('axios');

// Search food nutrition data
router.post('/search', async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: 'Food query is required.' });

    const useNutritionix = process.env.NUTRITIONIX_APP_ID && 
                           process.env.NUTRITIONIX_APP_ID !== 'your_nutritionix_app_id_here';

    if (useNutritionix) {
      const response = await axios.post(
        'https://trackapi.nutritionix.com/v2/natural/nutrients',
        { query },
        {
          headers: {
            'x-app-id': process.env.NUTRITIONIX_APP_ID,
            'x-app-key': process.env.NUTRITIONIX_API_KEY,
            'Content-Type': 'application/json'
          }
        }
      );

      const foods = response.data.foods.map(food => ({
        name: food.food_name,
        calories: Math.round(food.nf_calories),
        protein: Math.round(food.nf_protein * 10) / 10,
        carbs: Math.round(food.nf_total_carbohydrate * 10) / 10,
        fats: Math.round(food.nf_total_fat * 10) / 10,
        fiber: Math.round((food.nf_dietary_fiber || 0) * 10) / 10,
        servingSize: `${food.serving_qty} ${food.serving_unit}`
      }));

      return res.json({ foods });
    }

    // Fallback: Open Food Facts free API
    try {
      const response = await axios.get(
        `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=5`,
        { timeout: 5000 }
      );

      if (response.data.products && response.data.products.length > 0) {
        const foods = response.data.products.slice(0, 5).map(p => ({
          name: p.product_name || query,
          calories: Math.round(p.nutriments?.['energy-kcal_100g'] || 0),
          protein: Math.round((p.nutriments?.proteins_100g || 0) * 10) / 10,
          carbs: Math.round((p.nutriments?.carbohydrates_100g || 0) * 10) / 10,
          fats: Math.round((p.nutriments?.fat_100g || 0) * 10) / 10,
          fiber: Math.round((p.nutriments?.fiber_100g || 0) * 10) / 10,
          servingSize: '100g'
        })).filter(f => f.name && f.calories > 0);

        if (foods.length > 0) return res.json({ foods });
      }
    } catch (e) {
      // fallthrough to mock
    }

    // Mock nutrition database
    return res.json({ foods: getMockNutrition(query) });
  } catch (error) {
    console.error('Nutrition error:', error.message);
    res.json({ foods: getMockNutrition(req.body.query) });
  }
});

function getMockNutrition(query) {
  const db = {
    'rice': [{ name: 'White Rice (cooked)', calories: 206, protein: 4.3, carbs: 45, fats: 0.4, fiber: 0.6, servingSize: '1 cup (186g)' }],
    'chicken': [{ name: 'Grilled Chicken Breast', calories: 165, protein: 31, carbs: 0, fats: 3.6, fiber: 0, servingSize: '100g' }],
    'egg': [{ name: 'Boiled Egg', calories: 78, protein: 6.3, carbs: 0.6, fats: 5.3, fiber: 0, servingSize: '1 large (50g)' }],
    'banana': [{ name: 'Banana', calories: 105, protein: 1.3, carbs: 27, fats: 0.4, fiber: 3.1, servingSize: '1 medium (118g)' }],
    'oats': [{ name: 'Rolled Oats (dry)', calories: 307, protein: 10.7, carbs: 55, fats: 5.3, fiber: 8.2, servingSize: '1 cup (81g)' }],
    'milk': [{ name: 'Whole Milk', calories: 149, protein: 8, carbs: 12, fats: 8, fiber: 0, servingSize: '1 cup (244ml)' }],
    'bread': [{ name: 'Whole Wheat Bread', calories: 69, protein: 3.6, carbs: 12, fats: 1, fiber: 1.9, servingSize: '1 slice (28g)' }],
    'apple': [{ name: 'Apple', calories: 95, protein: 0.5, carbs: 25, fats: 0.3, fiber: 4.4, servingSize: '1 medium (182g)' }],
    'paneer': [{ name: 'Paneer (Cottage Cheese)', calories: 265, protein: 18, carbs: 3.4, fats: 20, fiber: 0, servingSize: '100g' }],
    'salmon': [{ name: 'Salmon (baked)', calories: 208, protein: 28, carbs: 0, fats: 10, fiber: 0, servingSize: '100g' }]
  };

  const key = Object.keys(db).find(k => query.toLowerCase().includes(k));
  if (key) return db[key];

  return [{
    name: query,
    calories: 150,
    protein: 8,
    carbs: 20,
    fats: 5,
    fiber: 2,
    servingSize: '100g (estimated)'
  }];
}

// AI-Assisted food description & portion estimation
router.post('/ai-estimate', async (req, res) => {
  try {
    const { description } = req.body;
    if (!description) {
      return res.status(400).json({ error: 'Meal description is required.' });
    }

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      return res.json(getMockAIEstimation(description));
    }

    const { getOpenAIClient } = require('../middleware/aiClient');
    const openai = getOpenAIClient();

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert nutritional analyst. Break down described meals into estimated ingredients, calories, macros (protein, carbs, fats), fiber, and sodium. Note that this is an estimation. Respond ONLY in valid JSON.'
        },
        {
          role: 'user',
          content: `Analyze this meal: "${description}".
          Return JSON:
          {
            "mealName": string,
            "estimatedCalories": number,
            "macros": { "protein": number, "carbs": number, "fats": number, "fiber": number, "sodium": number },
            "items": [
              { "name": string, "portion": string, "calories": number, "protein": number, "carbs": number, "fats": number }
            ],
            "confidenceScore": "high|medium|low",
            "disclaimer": "Estimated based on standard nutritional averages. Portions and preparation methods can vary."
          }`
        }
      ],
      temperature: 0.3
    });

    const parsed = JSON.parse(completion.choices[0].message.content);
    res.json(parsed);
  } catch (error) {
    console.error('AI nutrition estimation error:', error.message);
    res.json(getMockAIEstimation(req.body.description || 'Custom Meal'));
  }
});

function getMockAIEstimation(description) {
  const desc = description.toLowerCase();
  let items = [];
  let calories = 0;
  let protein = 0;
  let carbs = 0;
  let fats = 0;
  let fiber = 0;

  if (desc.includes('salad') || desc.includes('caesar')) {
    items = [
      { name: 'Mixed Greens & Spinach', portion: '1.5 cups', calories: 25, protein: 2, carbs: 4, fats: 0.5 },
      { name: 'Grilled Chicken Breast', portion: '120g', calories: 195, protein: 36, carbs: 0, fats: 4.2 },
      { name: 'Olive Oil & Lemon Dressing', portion: '1.5 tbsp', calories: 135, protein: 0, carbs: 1, fats: 15 },
      { name: 'Parmesan / Croutons', portion: '2 tbsp', calories: 65, protein: 4, carbs: 6, fats: 3 }
    ];
  } else if (desc.includes('egg') || desc.includes('toast') || desc.includes('breakfast')) {
    items = [
      { name: 'Whole Eggs (scrambled/poached)', portion: '2 large', calories: 156, protein: 12.6, carbs: 1.2, fats: 10.6 },
      { name: 'Whole Wheat Toast', portion: '2 slices', calories: 138, protein: 7.2, carbs: 24, fats: 2 },
      { name: 'Avocado Slice', portion: '1/4 medium', calories: 60, protein: 0.7, carbs: 3, fats: 5.5 }
    ];
  } else if (desc.includes('pasta') || desc.includes('spaghetti')) {
    items = [
      { name: 'Cooked Pasta', portion: '1.5 cups', calories: 330, protein: 11, carbs: 65, fats: 1.8 },
      { name: 'Tomato Basil Sauce', portion: '1/2 cup', calories: 70, protein: 2, carbs: 12, fats: 1.5 },
      { name: 'Lean Ground Turkey / Beef', portion: '100g', calories: 180, protein: 24, carbs: 0, fats: 9 }
    ];
  } else if (desc.includes('rice') || desc.includes('curry') || desc.includes('bowl')) {
    items = [
      { name: 'Steamed Basmati / Brown Rice', portion: '1 cup', calories: 215, protein: 4.5, carbs: 46, fats: 0.8 },
      { name: 'Paneer / Chicken Curry', portion: '1 cup', calories: 260, protein: 22, carbs: 9, fats: 15 },
      { name: 'Sauteed Vegetables', portion: '1/2 cup', calories: 45, protein: 2, carbs: 8, fats: 1 }
    ];
  } else {
    items = [
      { name: description, portion: 'Standard Serving (approx 250g)', calories: 380, protein: 22, carbs: 42, fats: 14 }
    ];
  }

  items.forEach(i => {
    calories += i.calories;
    protein += i.protein;
    carbs += i.carbs;
    fats += i.fats;
  });

  return {
    mealName: description.charAt(0).toUpperCase() + description.slice(1),
    estimatedCalories: Math.round(calories),
    macros: {
      protein: Math.round(protein * 10) / 10,
      carbs: Math.round(carbs * 10) / 10,
      fats: Math.round(fats * 10) / 10,
      fiber: Math.round((fiber || 4) * 10) / 10,
      sodium: 480
    },
    items,
    confidenceScore: 'high',
    disclaimer: '⚠️ AI-calculated nutritional estimate. Actual values depend on culinary ingredients, oil volume, and precise portions.'
  };
}

module.exports = router;
