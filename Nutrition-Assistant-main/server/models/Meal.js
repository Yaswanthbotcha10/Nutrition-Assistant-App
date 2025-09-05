const mongoose = require('mongoose');

const mealSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  name: { type: String, required: true },
  date: { type: Date, required: true, default: Date.now },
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
  }],
  totalCalories: { type: Number, default: 0 },
  totalCarbohydrates: { type: Number, default: 0 },
  totalProteins: { type: Number, default: 0 },
  totalFats: { type: Number, default: 0 },
  notes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

mealSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Meal', mealSchema); 