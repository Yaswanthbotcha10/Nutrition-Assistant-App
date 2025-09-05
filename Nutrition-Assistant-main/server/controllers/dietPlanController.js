const DietPlan = require('../models/DietPlan');
const Food = require('../models/Food');
const User = require('../models/User');

// Create a new diet plan
exports.createDietPlan = async (req, res) => {
  try {
    const {
      name,
      description,
      startDate,
      endDate,
      targetCalories,
      targetCarbohydrates,
      targetProteins,
      targetFats,
      goals,
      restrictions,
      meals
    } = req.body;
    const userId = req.user.id;

    // Validate target macros
    const totalTargetMacros = targetCarbohydrates + targetProteins + targetFats;
    if (Math.abs(totalTargetMacros - 100) > 5) {
      return res.status(400).json({ 
        message: 'Target macros should sum to approximately 100% (current: ' + totalTargetMacros + '%)' 
      });
    }

    // Validate meals if provided
    if (meals && meals.length > 0) {
      for (const meal of meals) {
        for (const foodItem of meal.foods) {
          const food = await Food.findById(foodItem.foodId);
          if (!food) {
            return res.status(404).json({ message: `Food with ID ${foodItem.foodId} not found` });
          }
        }
      }
    }

    const dietPlan = new DietPlan({
      userId,
      name,
      description,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      targetCalories,
      targetCarbohydrates,
      targetProteins,
      targetFats,
      goals: goals || [],
      restrictions: restrictions || [],
      meals: meals || []
    });

    await dietPlan.save();

    res.status(201).json({
      message: 'Diet plan created successfully',
      dietPlan
    });
  } catch (error) {
    console.error('Error creating diet plan:', error);
    res.status(500).json({ message: 'Error creating diet plan', error: error.message });
  }
};

// Get all diet plans for a user
exports.getUserDietPlans = async (req, res) => {
  try {
    const userId = req.user.id;
    const { isActive } = req.query;

    let query = { userId };
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const dietPlans = await DietPlan.find(query)
      .populate('meals.foods.foodId')
      .sort({ createdAt: -1 });

    res.json(dietPlans);
  } catch (error) {
    console.error('Error fetching diet plans:', error);
    res.status(500).json({ message: 'Error fetching diet plans', error: error.message });
  }
};

// Get a specific diet plan
exports.getDietPlan = async (req, res) => {
  try {
    const { dietPlanId } = req.params;
    const userId = req.user.id;

    const dietPlan = await DietPlan.findOne({ _id: dietPlanId, userId })
      .populate('meals.foods.foodId');

    if (!dietPlan) {
      return res.status(404).json({ message: 'Diet plan not found' });
    }

    res.json(dietPlan);
  } catch (error) {
    console.error('Error fetching diet plan:', error);
    res.status(500).json({ message: 'Error fetching diet plan', error: error.message });
  }
};

// Update a diet plan
exports.updateDietPlan = async (req, res) => {
  try {
    const { dietPlanId } = req.params;
    const userId = req.user.id;
    const updateData = req.body;

    const dietPlan = await DietPlan.findOne({ _id: dietPlanId, userId });
    if (!dietPlan) {
      return res.status(404).json({ message: 'Diet plan not found' });
    }

    // Validate target macros if provided
    if (updateData.targetCarbohydrates || updateData.targetProteins || updateData.targetFats) {
      const carbs = updateData.targetCarbohydrates || dietPlan.targetCarbohydrates;
      const proteins = updateData.targetProteins || dietPlan.targetProteins;
      const fats = updateData.targetFats || dietPlan.targetFats;
      
      const totalTargetMacros = carbs + proteins + fats;
      if (Math.abs(totalTargetMacros - 100) > 5) {
        return res.status(400).json({ 
          message: 'Target macros should sum to approximately 100% (current: ' + totalTargetMacros + '%)' 
        });
      }
    }

    // Validate meals if provided
    if (updateData.meals && updateData.meals.length > 0) {
      for (const meal of updateData.meals) {
        for (const foodItem of meal.foods) {
          const food = await Food.findById(foodItem.foodId);
          if (!food) {
            return res.status(404).json({ message: `Food with ID ${foodItem.foodId} not found` });
          }
        }
      }
    }

    // Update the diet plan
    Object.keys(updateData).forEach(key => {
      if (key === 'startDate' || key === 'endDate') {
        dietPlan[key] = new Date(updateData[key]);
      } else {
        dietPlan[key] = updateData[key];
      }
    });

    await dietPlan.save();

    res.json({
      message: 'Diet plan updated successfully',
      dietPlan
    });
  } catch (error) {
    console.error('Error updating diet plan:', error);
    res.status(500).json({ message: 'Error updating diet plan', error: error.message });
  }
};

// Delete a diet plan
exports.deleteDietPlan = async (req, res) => {
  try {
    const { dietPlanId } = req.params;
    const userId = req.user.id;

    const dietPlan = await DietPlan.findOneAndDelete({ _id: dietPlanId, userId });
    if (!dietPlan) {
      return res.status(404).json({ message: 'Diet plan not found' });
    }

    res.json({ message: 'Diet plan deleted successfully' });
  } catch (error) {
    console.error('Error deleting diet plan:', error);
    res.status(500).json({ message: 'Error deleting diet plan', error: error.message });
  }
};

// Generate recommended diet plan based on user profile
exports.generateRecommendedDietPlan = async (req, res) => {
  try {
    const userId = req.user.id;
    const { goals, restrictions } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Calculate BMR using Mifflin-St Jeor Equation
    let bmr;
    if (user.gender === 'male') {
      bmr = 10 * user.weight + 6.25 * user.height - 5 * user.age + 5;
    } else {
      bmr = 10 * user.weight + 6.25 * user.height - 5 * user.age - 161;
    }

    // Apply activity multiplier
    const activityMultipliers = {
      sedentary: 1.2,
      lightly_active: 1.375,
      moderately_active: 1.55,
      very_active: 1.725,
      extremely_active: 1.9
    };

    const tdee = bmr * activityMultipliers[user.activityLevel];

    // Adjust calories based on goals
    let targetCalories = tdee;
    if (goals && goals.includes('weight_loss')) {
      targetCalories = tdee * 0.85; // 15% deficit
    } else if (goals && goals.includes('muscle_gain')) {
      targetCalories = tdee * 1.1; // 10% surplus
    }

    // Calculate macro distribution
    let targetProteins, targetCarbohydrates, targetFats;
    
    if (goals && goals.includes('muscle_gain')) {
      targetProteins = 25; // 25% of calories
      targetFats = 25; // 25% of calories
      targetCarbohydrates = 50; // 50% of calories
    } else if (goals && goals.includes('weight_loss')) {
      targetProteins = 30; // 30% of calories
      targetFats = 30; // 30% of calories
      targetCarbohydrates = 40; // 40% of calories
    } else {
      targetProteins = 20; // 20% of calories
      targetFats = 30; // 30% of calories
      targetCarbohydrates = 50; // 50% of calories
    }

    // Get recommended foods based on restrictions
    let foodQuery = {};
    if (restrictions && restrictions.length > 0) {
      if (restrictions.includes('vegetarian')) {
        foodQuery.category = { $nin: ['proteins'] };
      }
      if (restrictions.includes('vegan')) {
        foodQuery.category = { $nin: ['proteins', 'dairy'] };
      }
      if (restrictions.includes('gluten-free')) {
        foodQuery.dietaryTags = { $nin: ['gluten'] };
      }
    }

    const recommendedFoods = await Food.find(foodQuery).limit(50);

    // Create sample meal plan
    const sampleMeals = [
      {
        dayOfWeek: 0,
        mealType: 'breakfast',
        foods: recommendedFoods.slice(0, 3).map(food => ({
          foodId: food._id,
          quantity: 100,
          servingSize: food.servingSize
        }))
      },
      {
        dayOfWeek: 0,
        mealType: 'lunch',
        foods: recommendedFoods.slice(3, 6).map(food => ({
          foodId: food._id,
          quantity: 150,
          servingSize: food.servingSize
        }))
      },
      {
        dayOfWeek: 0,
        mealType: 'dinner',
        foods: recommendedFoods.slice(6, 9).map(food => ({
          foodId: food._id,
          quantity: 200,
          servingSize: food.servingSize
        }))
      }
    ];

    const recommendedDietPlan = {
      name: `Recommended ${goals ? goals.join(' ') : 'Balanced'} Diet Plan`,
      description: `Personalized diet plan based on your profile and ${goals ? goals.join(', ') : 'maintenance'} goals`,
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      targetCalories: Math.round(targetCalories),
      targetCarbohydrates: Math.round(targetCarbohydrates),
      targetProteins: Math.round(targetProteins),
      targetFats: Math.round(targetFats),
      goals: goals || ['maintenance'],
      restrictions: restrictions || [],
      meals: sampleMeals
    };

    res.json({
      message: 'Recommended diet plan generated successfully',
      dietPlan: recommendedDietPlan,
      userProfile: {
        bmr: Math.round(bmr),
        tdee: Math.round(tdee),
        targetCalories: Math.round(targetCalories)
      }
    });
  } catch (error) {
    console.error('Error generating recommended diet plan:', error);
    res.status(500).json({ message: 'Error generating recommended diet plan', error: error.message });
  }
};

// Get diet plan adherence
exports.getDietPlanAdherence = async (req, res) => {
  try {
    const { dietPlanId } = req.params;
    const userId = req.user.id;
    const { startDate, endDate } = req.query;

    const dietPlan = await DietPlan.findOne({ _id: dietPlanId, userId });
    if (!dietPlan) {
      return res.status(404).json({ message: 'Diet plan not found' });
    }

    // Calculate adherence metrics
    const start = startDate ? new Date(startDate) : dietPlan.startDate;
    const end = endDate ? new Date(endDate) : dietPlan.endDate;

    // This would typically involve comparing actual meals with planned meals
    // For now, return basic adherence structure
    const adherence = {
      dietPlanId,
      startDate: start,
      endDate: end,
      totalDays: Math.ceil((end - start) / (1000 * 60 * 60 * 24)),
      adherencePercentage: 0, // Would be calculated based on actual vs planned meals
      caloriesAdherence: 0,
      macroAdherence: {
        carbohydrates: 0,
        proteins: 0,
        fats: 0
      },
      recommendations: [
        'Track your meals daily to improve adherence',
        'Plan your meals in advance',
        'Keep healthy snacks available'
      ]
    };

    res.json(adherence);
  } catch (error) {
    console.error('Error fetching diet plan adherence:', error);
    res.status(500).json({ message: 'Error fetching diet plan adherence', error: error.message });
  }
}; 