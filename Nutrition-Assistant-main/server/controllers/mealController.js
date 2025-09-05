const Meal = require('../models/Meal');
const Food = require('../models/Food');
const NutritionFact = require('../models/NutritionFact');

// Create a new meal
exports.createMeal = async (req, res) => {
  try {
    const { name, date, mealType, foods, notes } = req.body;
    const userId = req.user.id;

    // Calculate total nutritional values
    let totalCalories = 0;
    let totalCarbohydrates = 0;
    let totalProteins = 0;
    let totalFats = 0;

    // Validate and calculate nutrition for each food
    const validatedFoods = [];
    for (const foodItem of foods) {
      const food = await Food.findById(foodItem.foodId);
      if (!food) {
        return res.status(404).json({ message: `Food with ID ${foodItem.foodId} not found` });
      }

      const ratio = foodItem.quantity / 100; // Convert to ratio based on 100g serving
      totalCalories += food.calories * ratio;
      totalCarbohydrates += food.carbohydrates * ratio;
      totalProteins += food.proteins * ratio;
      totalFats += food.fats * ratio;

      validatedFoods.push({
        foodId: food._id,
        quantity: foodItem.quantity,
        servingSize: foodItem.servingSize || food.servingSize
      });
    }

    const meal = new Meal({
      userId,
      name,
      date: new Date(date),
      mealType,
      foods: validatedFoods,
      totalCalories: Math.round(totalCalories),
      totalCarbohydrates: Math.round(totalCarbohydrates * 10) / 10,
      totalProteins: Math.round(totalProteins * 10) / 10,
      totalFats: Math.round(totalFats * 10) / 10,
      notes
    });

    await meal.save();

    // Create nutrition fact record
    const nutritionFact = new NutritionFact({
      mealId: meal._id,
      userId,
      date: meal.date,
      calories: meal.totalCalories,
      carbohydrates: meal.totalCarbohydrates,
      proteins: meal.totalProteins,
      fats: meal.totalFats
    });
    await nutritionFact.save();

    // Populate food details for response
    await meal.populate('foods.foodId');

    res.status(201).json({
      message: 'Meal created successfully',
      meal
    });
  } catch (error) {
    console.error('Error creating meal:', error);
    res.status(500).json({ message: 'Error creating meal', error: error.message });
  }
};

// Get all meals for a user
exports.getUserMeals = async (req, res) => {
  try {
    const userId = req.user.id;
    const { date, mealType } = req.query;

    let query = { userId };

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    if (mealType) {
      query.mealType = mealType;
    }

    const meals = await Meal.find(query)
      .populate('foods.foodId')
      .sort({ date: -1, createdAt: -1 });

    res.json(meals);
  } catch (error) {
    console.error('Error fetching meals:', error);
    res.status(500).json({ message: 'Error fetching meals', error: error.message });
  }
};

// Get a specific meal
exports.getMeal = async (req, res) => {
  try {
    const { mealId } = req.params;
    const userId = req.user.id;

    const meal = await Meal.findOne({ _id: mealId, userId })
      .populate('foods.foodId');

    if (!meal) {
      return res.status(404).json({ message: 'Meal not found' });
    }

    res.json(meal);
  } catch (error) {
    console.error('Error fetching meal:', error);
    res.status(500).json({ message: 'Error fetching meal', error: error.message });
  }
};

// Update a meal
exports.updateMeal = async (req, res) => {
  try {
    const { mealId } = req.params;
    const userId = req.user.id;
    const { name, date, mealType, foods, notes } = req.body;

    const meal = await Meal.findOne({ _id: mealId, userId });
    if (!meal) {
      return res.status(404).json({ message: 'Meal not found' });
    }

    // Recalculate nutritional values if foods are updated
    if (foods) {
      let totalCalories = 0;
      let totalCarbohydrates = 0;
      let totalProteins = 0;
      let totalFats = 0;

      const validatedFoods = [];
      for (const foodItem of foods) {
        const food = await Food.findById(foodItem.foodId);
        if (!food) {
          return res.status(404).json({ message: `Food with ID ${foodItem.foodId} not found` });
        }

        const ratio = foodItem.quantity / 100;
        totalCalories += food.calories * ratio;
        totalCarbohydrates += food.carbohydrates * ratio;
        totalProteins += food.proteins * ratio;
        totalFats += food.fats * ratio;

        validatedFoods.push({
          foodId: food._id,
          quantity: foodItem.quantity,
          servingSize: foodItem.servingSize || food.servingSize
        });
      }

      meal.foods = validatedFoods;
      meal.totalCalories = Math.round(totalCalories);
      meal.totalCarbohydrates = Math.round(totalCarbohydrates * 10) / 10;
      meal.totalProteins = Math.round(totalProteins * 10) / 10;
      meal.totalFats = Math.round(totalFats * 10) / 10;

      // Update nutrition fact
      await NutritionFact.findOneAndUpdate(
        { mealId: meal._id },
        {
          calories: meal.totalCalories,
          carbohydrates: meal.totalCarbohydrates,
          proteins: meal.totalProteins,
          fats: meal.totalFats
        }
      );
    }

    if (name) meal.name = name;
    if (date) meal.date = new Date(date);
    if (mealType) meal.mealType = mealType;
    if (notes !== undefined) meal.notes = notes;

    await meal.save();
    await meal.populate('foods.foodId');

    res.json({
      message: 'Meal updated successfully',
      meal
    });
  } catch (error) {
    console.error('Error updating meal:', error);
    res.status(500).json({ message: 'Error updating meal', error: error.message });
  }
};

// Delete a meal
exports.deleteMeal = async (req, res) => {
  try {
    const { mealId } = req.params;
    const userId = req.user.id;

    const meal = await Meal.findOneAndDelete({ _id: mealId, userId });
    if (!meal) {
      return res.status(404).json({ message: 'Meal not found' });
    }

    // Delete associated nutrition fact
    await NutritionFact.findOneAndDelete({ mealId });

    res.json({ message: 'Meal deleted successfully' });
  } catch (error) {
    console.error('Error deleting meal:', error);
    res.status(500).json({ message: 'Error deleting meal', error: error.message });
  }
};

// Get daily nutrition summary
exports.getDailyNutrition = async (req, res) => {
  try {
    const userId = req.user.id;
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();

    const startDate = new Date(targetDate);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(targetDate);
    endDate.setHours(23, 59, 59, 999);

    const meals = await Meal.find({
      userId,
      date: { $gte: startDate, $lte: endDate }
    });

    const dailyTotals = {
      calories: 0,
      carbohydrates: 0,
      proteins: 0,
      fats: 0,
      meals: meals.length
    };

    meals.forEach(meal => {
      dailyTotals.calories += meal.totalCalories;
      dailyTotals.carbohydrates += meal.totalCarbohydrates;
      dailyTotals.proteins += meal.totalProteins;
      dailyTotals.fats += meal.totalFats;
    });

    res.json({
      date: targetDate.toISOString().split('T')[0],
      totals: dailyTotals,
      meals
    });
  } catch (error) {
    console.error('Error fetching daily nutrition:', error);
    res.status(500).json({ message: 'Error fetching daily nutrition', error: error.message });
  }
};

exports.getMealReports = async (req, res) => {
  try {
    const userId = req.user.id;
    const range = req.query.range || 'week';
    const now = new Date();
    let startDate;
    if (range === 'week') {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 6);
    } else if (range === 'month') {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 29);
    } else if (range === 'quarter') {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 89);
    } else {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 6);
    }

    // Fetch meals for user in range
    const meals = await Meal.find({
      userId,
      date: { $gte: startDate, $lte: now }
    }).sort({ date: 1 });

    // --- Weekly Nutrition ---
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyNutrition = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(now);
      day.setDate(now.getDate() - (6 - i));
      const dayMeals = meals.filter(m => {
        const d = new Date(m.date);
        return d.getFullYear() === day.getFullYear() && d.getMonth() === day.getMonth() && d.getDate() === day.getDate();
      });
      weeklyNutrition.push({
        day: dayNames[day.getDay()],
        calories: Math.round(dayMeals.reduce((sum, m) => sum + (m.totalCalories || 0), 0)),
        carbs: Math.round(dayMeals.reduce((sum, m) => sum + (m.totalCarbohydrates || 0), 0)),
        proteins: Math.round(dayMeals.reduce((sum, m) => sum + (m.totalProteins || 0), 0)),
        fats: Math.round(dayMeals.reduce((sum, m) => sum + (m.totalFats || 0), 0)),
      });
    }

    // --- Monthly Nutrition (weekly averages) ---
    const monthlyNutrition = [];
    if (range !== 'week') {
      for (let w = 0; w < 4; w++) {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - (29 - w * 7));
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        const weekMeals = meals.filter(m => {
          const d = new Date(m.date);
          return d >= weekStart && d <= weekEnd;
        });
        const avgCalories = weekMeals.length ? Math.round(weekMeals.reduce((sum, m) => sum + (m.totalCalories || 0), 0) / weekMeals.length) : 0;
        const avgCarbs = weekMeals.length ? Math.round(weekMeals.reduce((sum, m) => sum + (m.totalCarbohydrates || 0), 0) / weekMeals.length) : 0;
        const avgProteins = weekMeals.length ? Math.round(weekMeals.reduce((sum, m) => sum + (m.totalProteins || 0), 0) / weekMeals.length) : 0;
        const avgFats = weekMeals.length ? Math.round(weekMeals.reduce((sum, m) => sum + (m.totalFats || 0), 0) / weekMeals.length) : 0;
        monthlyNutrition.push({
          week: `Week ${w + 1}`,
          avgCalories,
          avgCarbs,
          avgProteins,
          avgFats
        });
      }
    }

    // --- Meal History ---
    const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];
    const mealHistory = mealTypes.map(type => {
      const typeMeals = meals.filter(m => m.mealType === type);
      return {
        meal: type.charAt(0).toUpperCase() + type.slice(1),
        count: typeMeals.length,
        avgCalories: typeMeals.length ? Math.round(typeMeals.reduce((sum, m) => sum + (m.totalCalories || 0), 0) / typeMeals.length) : 0
      };
    });

    // --- Top Foods ---
    const foodCount = {};
    for (const meal of meals) {
      for (const food of meal.foods) {
        if (!food.foodName && food.foodId && food.foodId.name) food.foodName = food.foodId.name;
        const name = food.foodName || (food.foodId && food.foodId.name) || 'Unknown';
        if (!foodCount[name]) foodCount[name] = { name, frequency: 0, totalCalories: 0 };
        foodCount[name].frequency += 1;
        foodCount[name].totalCalories += meal.totalCalories || 0;
      }
    }
    const topFoods = Object.values(foodCount)
      .map(f => ({ name: f.name, frequency: f.frequency, avgCalories: f.frequency ? Math.round(f.totalCalories / f.frequency) : 0 }))
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 5);

    // --- Nutrition Summary ---
    const totalMeals = meals.length;
    const avgDailyCalories = totalMeals ? Math.round(meals.reduce((sum, m) => sum + (m.totalCalories || 0), 0) / 7) : 0;
    const avgDailyCarbs = totalMeals ? Math.round(meals.reduce((sum, m) => sum + (m.totalCarbohydrates || 0), 0) / 7) : 0;
    const avgDailyProteins = totalMeals ? Math.round(meals.reduce((sum, m) => sum + (m.totalProteins || 0), 0) / 7) : 0;
    const avgDailyFats = totalMeals ? Math.round(meals.reduce((sum, m) => sum + (m.totalFats || 0), 0) / 7) : 0;
    // For demo, mock goalAchievement and streakDays
    const goalAchievement = 85;
    const streakDays = 7;

    // --- BMI History (mocked unless you store weight history) ---
    const bmiHistory = [
      { date: '2024-01-01', bmi: 24.2 },
      { date: '2024-01-08', bmi: 24.1 },
      { date: '2024-01-15', bmi: 23.9 },
      { date: '2024-01-22', bmi: 23.8 },
      { date: '2024-01-29', bmi: 23.6 }
    ];

    return res.json({
      weeklyNutrition,
      monthlyNutrition,
      bmiHistory,
      mealHistory,
      topFoods,
      nutritionSummary: {
        totalMeals,
        avgDailyCalories,
        avgDailyCarbs,
        avgDailyProteins,
        avgDailyFats,
        goalAchievement,
        streakDays
      }
    });
  } catch (error) {
    console.error('Error generating meal reports:', error);
    res.status(500).json({ message: 'Error generating meal reports' });
  }
}; 