const mongoose = require('mongoose');

const dietPlanSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  name: { type: String, required: true },
  description: String,
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  targetCalories: { type: Number, required: true },
  targetCarbohydrates: { type: Number, required: true },
  targetProteins: { type: Number, required: true },
  targetFats: { type: Number, required: true },
  goals: [String], // e.g., ['weight_loss', 'muscle_gain']
  restrictions: [String], // e.g., ['vegetarian', 'gluten-free']
  isActive: { type: Boolean, default: true },
  meals: [{
    dayOfWeek: { 
      type: Number, 
      required: true, 
      min: 0, 
      max: 6 // 0 = Sunday, 6 = Saturday
    },
    mealType: { 
      type: String, 
      required: true, 
      enum: ['breakfast', 'lunch', 'dinner', 'snack'] 
    },
    foods: [{
      foodId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Food', 
        required: true 
      },
      quantity: { type: Number, required: true }, // in grams
      servingSize: { type: Number, required: true } // in grams
    }]
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

dietPlanSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('DietPlan', dietPlanSchema); 