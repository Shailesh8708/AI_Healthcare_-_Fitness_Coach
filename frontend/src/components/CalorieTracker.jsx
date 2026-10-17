import { useState } from 'react'
import axios from 'axios'
import { Doughnut, Bar } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js'
import { FiPlus, FiTrash2, FiSearch, FiZap, FiCamera, FiCheck, FiSliders, FiDownloadCloud } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import Nutrition3DVisualizer from './3d/Nutrition3DVisualizer'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement)

export default function CalorieTracker() {
  const { profile, meals, addMeal, deleteMeal, consumedCalories, consumedProtein, consumedCarbs, consumedFats, consumedFiber, activeDietPlan } = useApp()

  const [query, setQuery] = useState('')
  const [mealCategory, setMealCategory] = useState('Breakfast')
  const [servingQty, setServingQty] = useState(1)
  const [loading, setLoading] = useState(false)
  const [searchResults, setSearchResults] = useState([])
  const [activeTab, setActiveTab] = useState('diary') // 'diary', 'custom', 'ai-estimate'

  // Custom Food Form
  const [customName, setCustomName] = useState('')
  const [customCal, setCustomCal] = useState('')
  const [customProt, setCustomProt] = useState('')
  const [customCarb, setCustomCarb] = useState('')
  const [customFat, setCustomFat] = useState('')
  const [customFiber, setCustomFiber] = useState('')

  // AI Meal Estimation
  const [aiDescription, setAiDescription] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiEstimateResult, setAiEstimateResult] = useState(null)

  const targetCalories = profile.dailyCalorieTarget || 2400
  const targetProtein = Math.round((targetCalories * 0.3) / 4)
  const targetCarbs = Math.round((targetCalories * 0.45) / 4)
  const targetFats = Math.round((targetCalories * 0.25) / 9)

  const searchFood = async () => {
    if (!query.trim()) return
    setLoading(true)
    try {
      const res = await axios.post('/api/nutrition/search', { query })
      setSearchResults(res.data.foods || [])
    } catch {
      setSearchResults([])
    } finally {
      setLoading(false)
    }
  }

  const handleAddSearchResult = (food) => {
    const qty = Number(servingQty) || 1
    addMeal({
      name: food.name,
      category: mealCategory,
      calories: Math.round(food.calories * qty),
      protein: Math.round(food.protein * qty * 10) / 10,
      carbs: Math.round(food.carbs * qty * 10) / 10,
      fats: Math.round(food.fats * qty * 10) / 10,
      fiber: Math.round((food.fiber || 0) * qty * 10) / 10,
      servingSize: `${qty} x (${food.servingSize || 'serving'})`
    })
    setSearchResults([])
    setQuery('')
  }

  const handleAddCustom = (e) => {
    e.preventDefault()
    if (!customName || !customCal) return

    addMeal({
      name: customName,
      category: mealCategory,
      calories: Number(customCal),
      protein: Number(customProt || 0),
      carbs: Number(customCarb || 0),
      fats: Number(customFat || 0),
      fiber: Number(customFiber || 0),
      servingSize: '1 Custom Portion'
    })

    setCustomName('')
    setCustomCal('')
    setCustomProt('')
    setCustomCarb('')
    setCustomFat('')
    setCustomFiber('')
    setActiveTab('diary')
  }

  const handleAiEstimate = async () => {
    if (!aiDescription.trim()) return
    setAiLoading(true)
    try {
      const res = await axios.post('/api/nutrition/ai-estimate', { description: aiDescription })
      setAiEstimateResult(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setAiLoading(false)
    }
  }

  const confirmAiMeal = () => {
    if (!aiEstimateResult) return
    addMeal({
      name: aiEstimateResult.mealName,
      category: mealCategory,
      calories: aiEstimateResult.estimatedCalories,
      protein: aiEstimateResult.macros.protein,
      carbs: aiEstimateResult.macros.carbs,
      fats: aiEstimateResult.macros.fats,
      fiber: aiEstimateResult.macros.fiber,
      servingSize: 'AI Estimated Portion'
    })
    setAiEstimateResult(null)
    setAiDescription('')
    setActiveTab('diary')
  }

  const importMealFromDietPlan = (meal) => {
    addMeal({
      name: meal.name,
      category: meal.type || mealCategory,
      calories: meal.calories,
      protein: meal.protein,
      carbs: Math.round((meal.calories * 0.45) / 4),
      fats: Math.round((meal.calories * 0.25) / 9),
      fiber: 4,
      servingSize: 'Plan Serving'
    })
  }

  // Chart configurations
  const macroDoughnutData = {
    labels: ['Protein (g)', 'Carbs (g)', 'Fats (g)'],
    datasets: [{
      data: [consumedProtein, consumedCarbs, consumedFats],
      backgroundColor: ['#0ea5e9', '#f59e0b', '#10b981'],
      borderWidth: 2,
      borderColor: '#ffffff',
      hoverOffset: 4
    }]
  }

  const barComparisonData = {
    labels: ['Calories', 'Protein (g)', 'Carbs (g)', 'Fats (g)'],
    datasets: [
      {
        label: 'Consumed',
        data: [consumedCalories, consumedProtein, consumedCarbs, consumedFats],
        backgroundColor: '#f97316',
        borderRadius: 8
      },
      {
        label: 'Daily Target',
        data: [targetCalories, targetProtein, targetCarbs, targetFats],
        backgroundColor: '#e2e8f0',
        borderRadius: 8
      }
    ]
  }

  return (
    <div className="space-y-6 animate-slide-up pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 mb-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            3D Bio-Nutrition & Macro Engine
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-extrabold text-slate-900 tracking-tight">
            Calorie Counter & Macro Tracker
          </h2>
          <p className="text-slate-500 text-xs md:text-sm mt-1">
            Log foods with verified database queries, custom formulations, or AI natural language meal estimation.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <button
            onClick={() => setActiveTab('diary')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'diary' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Food Diary
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'custom' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Custom Food
          </button>
          <button
            onClick={() => setActiveTab('ai-estimate')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
              activeTab === 'ai-estimate' ? 'bg-purple-600 text-white shadow-sm' : 'text-purple-600 hover:text-purple-700'
            }`}
          >
            <FiZap size={13} /> AI Meal Estimator
          </button>
        </div>
      </div>

      {/* 3D Visualizer & Nutrient Stat Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* 3D Macro Sphere */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-4 border border-slate-200/90 shadow-glass flex flex-col items-center justify-center">
          <span className="text-xs font-bold text-slate-700 mb-1">Interactive 3D Macro Equilibrium</span>
          <Nutrition3DVisualizer 
            calories={consumedCalories} 
            targetCalories={targetCalories}
            protein={consumedProtein}
            carbs={consumedCarbs}
            fats={consumedFats}
          />
        </div>

        {/* 4 Macro Biomarker Cards */}
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-2 gap-4">
          <div className="glass-card rounded-2xl p-4 border-l-4 border-l-orange-500">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">Energy Burn / Intake</span>
            <div className="text-2xl font-display font-extrabold text-slate-900">
              {consumedCalories} <span className="text-xs font-semibold text-slate-400">/ {targetCalories} kcal</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
              <div 
                className="bg-orange-500 h-1.5 rounded-full" 
                style={{ width: `${Math.min(100, (consumedCalories / targetCalories) * 100)}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 font-medium mt-1 block">
              {targetCalories - consumedCalories > 0 ? `${targetCalories - consumedCalories} kcal remaining` : 'Target reached'}
            </span>
          </div>

          <div className="glass-card rounded-2xl p-4 border-l-4 border-l-sky-500">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">Protein Synthesis</span>
            <div className="text-2xl font-display font-extrabold text-slate-900">
              {consumedProtein} <span className="text-xs font-semibold text-slate-400">/ {targetProtein} g</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
              <div 
                className="bg-sky-500 h-1.5 rounded-full" 
                style={{ width: `${Math.min(100, (consumedProtein / targetProtein) * 100)}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 font-medium mt-1 block">
              {targetProtein - consumedProtein > 0 ? `${targetProtein - consumedProtein}g to daily target` : 'Target reached'}
            </span>
          </div>

          <div className="glass-card rounded-2xl p-4 border-l-4 border-l-amber-500">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">Complex Carbohydrates</span>
            <div className="text-2xl font-display font-extrabold text-slate-900">
              {consumedCarbs} <span className="text-xs font-semibold text-slate-400">/ {targetCarbs} g</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
              <div 
                className="bg-amber-500 h-1.5 rounded-full" 
                style={{ width: `${Math.min(100, (consumedCarbs / targetCarbs) * 100)}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 font-medium mt-1 block">Glycogen fuel</span>
          </div>

          <div className="glass-card rounded-2xl p-4 border-l-4 border-l-emerald-500">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">Healthy Lipids & Fiber</span>
            <div className="text-2xl font-display font-extrabold text-slate-900">
              {consumedFats}g <span className="text-xs font-semibold text-slate-400">Fats | {consumedFiber}g Fiber</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
              <div 
                className="bg-emerald-500 h-1.5 rounded-full" 
                style={{ width: `${Math.min(100, (consumedFats / targetFats) * 100)}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 font-medium mt-1 block">Hormonal & gut health</span>
          </div>
        </div>
      </div>

      {/* TAB 1: FOOD SEARCH & LOGGING DIARY */}
      {activeTab === 'diary' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left: Search & Quick Add */}
          <div className="lg:col-span-5 space-y-4">
            <div className="glass-card rounded-3xl p-6 space-y-4">
              <h3 className="font-display font-bold text-slate-900 text-sm">Log Food Intake</h3>

              {/* Meal Category & Qty */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Meal Period</label>
                  <select 
                    value={mealCategory} 
                    onChange={e => setMealCategory(e.target.value)}
                    className="input-futuristic w-full text-xs"
                  >
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Dinner">Dinner</option>
                    <option value="Snack">Snack</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Portion Servings</label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={servingQty}
                    onChange={e => setServingQty(e.target.value)}
                    className="input-futuristic w-full text-xs"
                  />
                </div>
              </div>

              {/* Search Bar */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Search food (e.g. Oatmeal, Grilled Chicken)..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && searchFood()}
                  className="input-futuristic flex-1 text-xs"
                />
                <button 
                  onClick={searchFood}
                  disabled={loading}
                  className="btn-vibrant-orange px-4 py-2 text-xs flex items-center gap-1"
                >
                  <FiSearch /> Search
                </button>
              </div>

              {/* Search Results */}
              {searchResults.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100 max-h-56 overflow-y-auto">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Verified Search Results</span>
                  {searchResults.map((food, i) => (
                    <div 
                      key={i} 
                      className="p-3 bg-slate-50 hover:bg-orange-50/50 rounded-2xl border border-slate-200/80 flex items-center justify-between transition-colors"
                    >
                      <div>
                        <h4 className="font-bold text-slate-800 text-xs">{food.name}</h4>
                        <p className="text-[11px] text-slate-500 font-medium">
                          {food.calories} kcal • P: {food.protein}g | C: {food.carbs}g | F: {food.fats}g
                        </p>
                        <span className="text-[10px] text-slate-400">{food.servingSize}</span>
                      </div>
                      <button
                        onClick={() => handleAddSearchResult(food)}
                        className="px-3 py-1.5 bg-orange-500 text-white rounded-xl text-xs font-bold shadow-sm hover:bg-orange-600"
                      >
                        + Log
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Quick Sync from Active Diet Plan */}
              {activeDietPlan && activeDietPlan.weekPlan && (
                <div className="pt-3 border-t border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-2">Import from 7-Day Diet Plan</span>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {activeDietPlan.weekPlan[0]?.meals?.map((m, idx) => (
                      <div key={idx} className="p-2 bg-emerald-50/50 rounded-xl border border-emerald-100 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-slate-800">{m.name}</span>
                          <span className="text-[10px] text-slate-400 ml-1">({m.calories} kcal)</span>
                        </div>
                        <button
                          onClick={() => importMealFromDietPlan(m)}
                          className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 bg-white px-2 py-0.5 rounded-lg border border-emerald-200"
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Today's Logged Meals Diary */}
          <div className="lg:col-span-7 space-y-4">
            <div className="glass-card rounded-3xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold text-slate-900 text-base">
                  Today's Food Diary ({meals.length} items logged)
                </h3>
                <span className="text-xs font-extrabold text-orange-600 bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
                  Total: {consumedCalories} kcal
                </span>
              </div>

              {meals.length === 0 ? (
                <div className="p-10 text-center text-slate-400 text-xs">
                  <span className="text-3xl block mb-2">🥗</span>
                  No meals logged today yet. Use the search box or AI Estimator on the left to start logging.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {meals.map((item) => (
                    <div 
                      key={item.id}
                      className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200/80 flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                            {item.category || 'Meal'}
                          </span>
                          <h4 className="font-bold text-slate-800 text-xs">{item.name}</h4>
                          <span className="text-[10px] text-slate-400">{item.time}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-1.5 text-[11px] font-medium text-slate-500">
                          <span className="font-bold text-orange-600">{item.calories} kcal</span>
                          <span>•</span>
                          <span className="text-sky-600 font-semibold">{item.protein}g Protein</span>
                          <span>•</span>
                          <span className="text-amber-600 font-semibold">{item.carbs}g Carbs</span>
                          <span>•</span>
                          <span className="text-emerald-600 font-semibold">{item.fats}g Fats</span>
                        </div>
                      </div>

                      <button
                        onClick={() => deleteMeal(item.id)}
                        className="w-8 h-8 rounded-xl bg-white text-slate-400 hover:text-rose-500 border border-slate-200 flex items-center justify-center transition-colors shadow-sm"
                        title="Delete meal"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Macro Breakdown Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="glass-card rounded-2xl p-4">
                <span className="text-xs font-bold text-slate-700 block mb-2">Macro Distribution</span>
                <div className="h-44 flex items-center justify-center">
                  <Doughnut data={macroDoughnutData} options={{ responsive: true, cutout: '65%' }} />
                </div>
              </div>
              <div className="glass-card rounded-2xl p-4">
                <span className="text-xs font-bold text-slate-700 block mb-2">Intake vs Daily Target</span>
                <div className="h-44">
                  <Bar data={barComparisonData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CUSTOM FOOD CREATOR */}
      {activeTab === 'custom' && (
        <div className="max-w-xl mx-auto glass-card rounded-3xl p-6 space-y-4">
          <h3 className="font-display font-bold text-slate-900 text-base">Create Custom Food Item</h3>
          <p className="text-slate-500 text-xs">Enter exact nutritional values from product packaging.</p>

          <form onSubmit={handleAddCustom} className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Food / Dish Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Homemade Protein Pancake"
                value={customName}
                onChange={e => setCustomName(e.target.value)}
                className="input-futuristic w-full text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Calories (kcal)</label>
                <input
                  type="number"
                  required
                  placeholder="350"
                  value={customCal}
                  onChange={e => setCustomCal(e.target.value)}
                  className="input-futuristic w-full text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Protein (g)</label>
                <input
                  type="number"
                  placeholder="25"
                  value={customProt}
                  onChange={e => setCustomProt(e.target.value)}
                  className="input-futuristic w-full text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Carbs (g)</label>
                <input
                  type="number"
                  placeholder="40"
                  value={customCarb}
                  onChange={e => setCustomCarb(e.target.value)}
                  className="input-futuristic w-full text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Fats (g)</label>
                <input
                  type="number"
                  placeholder="8"
                  value={customFat}
                  onChange={e => setCustomFat(e.target.value)}
                  className="input-futuristic w-full text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Fiber (g)</label>
                <input
                  type="number"
                  placeholder="4"
                  value={customFiber}
                  onChange={e => setCustomFiber(e.target.value)}
                  className="input-futuristic w-full text-xs"
                />
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('diary')}
                className="btn-outline-glass px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-vibrant-orange px-5 py-2 text-xs font-bold"
              >
                Save & Log to Diary
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: AI MEAL ESTIMATOR */}
      {activeTab === 'ai-estimate' && (
        <div className="max-w-2xl mx-auto glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🤖</span>
            <div>
              <h3 className="font-display font-bold text-slate-900 text-base">AI Meal Vision & Description Estimation</h3>
              <p className="text-slate-500 text-xs">Describe your whole meal in plain English. FitAI calculates estimated portion macros.</p>
            </div>
          </div>

          <div className="space-y-3">
            <textarea
              rows={3}
              placeholder="e.g. 2 whole poached eggs on sourdough toast, sliced avocado with lime, and a cup of black coffee..."
              value={aiDescription}
              onChange={e => setAiDescription(e.target.value)}
              className="input-futuristic w-full text-xs resize-none"
            />

            <button
              onClick={handleAiEstimate}
              disabled={aiLoading || !aiDescription.trim()}
              className="w-full btn-vibrant-purple py-3 text-xs flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {aiLoading ? 'Analyzing Nutritional Composition...' : 'Estimate Nutritional Values with AI'}
            </button>
          </div>

          {/* AI Estimate Confirmation Box */}
          {aiEstimateResult && (
            <div className="p-4 bg-purple-50/60 rounded-2xl border border-purple-200 space-y-3 animate-slide-up">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-purple-950 text-sm">{aiEstimateResult.mealName}</h4>
                <span className="text-xs font-extrabold text-purple-700 bg-white px-2.5 py-1 rounded-full shadow-sm">
                  {aiEstimateResult.estimatedCalories} kcal
                </span>
              </div>

              {/* Items Breakdown */}
              <div className="space-y-1.5">
                {aiEstimateResult.items?.map((item, idx) => (
                  <div key={idx} className="p-2 bg-white rounded-xl border border-purple-100 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{item.name} ({item.portion})</span>
                    <span className="text-slate-500 font-medium">{item.calories} cal | {item.protein}g P</span>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-purple-800 leading-relaxed">
                {aiEstimateResult.disclaimer}
              </p>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  onClick={() => setAiEstimateResult(null)}
                  className="btn-outline-glass px-4 py-2 text-xs"
                >
                  Discard
                </button>
                <button
                  onClick={confirmAiMeal}
                  className="btn-vibrant-orange px-5 py-2 text-xs font-bold"
                >
                  Confirm & Save to Diary
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
