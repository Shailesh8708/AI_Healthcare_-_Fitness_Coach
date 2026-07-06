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

module.exports = router;
