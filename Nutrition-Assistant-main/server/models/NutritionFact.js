const mongoose = require('mongoose');

const nutritionFactSchema = new mongoose.Schema({
  mealId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Meal' 
  },
  dietPlanId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'DietPlan' 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  date: { type: Date, required: true, default: Date.now },
  calories: { type: Number, required: true },
  carbohydrates: { type: Number, required: true },
  proteins: { type: Number, required: true },
  fats: { type: Number, required: true },
  fiber: { type: Number, default: 0 },
  sugar: { type: Number, default: 0 },
  sodium: { type: Number, default: 0 },
  cholesterol: { type: Number, default: 0 },
  vitaminA: { type: Number, default: 0 },
  vitaminC: { type: Number, default: 0 },
  vitaminD: { type: Number, default: 0 },
  vitaminE: { type: Number, default: 0 },
  vitaminK: { type: Number, default: 0 },
  calcium: { type: Number, default: 0 },
  iron: { type: Number, default: 0 },
  magnesium: { type: Number, default: 0 },
  phosphorus: { type: Number, default: 0 },
  potassium: { type: Number, default: 0 },
  zinc: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

// Ensure either mealId or dietPlanId is provided, but not both
nutritionFactSchema.pre('save', function(next) {
  if (!this.mealId && !this.dietPlanId) {
    return next(new Error('Either mealId or dietPlanId must be provided'));
  }
  if (this.mealId && this.dietPlanId) {
    return next(new Error('Cannot have both mealId and dietPlanId'));
  }
  next();
});

module.exports = mongoose.model('NutritionFact', nutritionFactSchema); 