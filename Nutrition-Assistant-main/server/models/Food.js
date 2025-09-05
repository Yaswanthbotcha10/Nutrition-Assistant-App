const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },

  category: { 
    type: String, 
    required: true,
    enum: [
      'fruits',
      'vegetables',
      'grains',
      'proteins',
      'dairy',
      'fats',
      'beverages',
      'snacks',
      'other'
    ]
  },

  // Macronutrients (per 100g)
  calories: { type: Number, required: true },
  carbohydrates: { type: Number, required: true },
  proteins: { type: Number, required: true },
  fats: { type: Number, required: true },

  // Optional nutrients
  fiber: { type: Number, default: 0 },
  sugar: { type: Number, default: 0 },
  sodium: { type: Number, default: 0 },
  cholesterol: { type: Number, default: 0 },

  // Vitamins (per 100g)
  vitaminA: { type: Number, default: 0 },
  vitaminC: { type: Number, default: 0 },
  vitaminD: { type: Number, default: 0 },
  vitaminE: { type: Number, default: 0 },
  vitaminK: { type: Number, default: 0 },

  // Minerals (per 100g)
  calcium: { type: Number, default: 0 },
  iron: { type: Number, default: 0 },
  magnesium: { type: Number, default: 0 },
  phosphorus: { type: Number, default: 0 },
  potassium: { type: Number, default: 0 },
  zinc: { type: Number, default: 0 },

  // Serving info
  servingSize: { type: Number, default: 100 },
  servingUnit: { type: String, default: 'g' },

  // Extra fields
  isCommon: { type: Boolean, default: false },
  allergens: [String],       // e.g., ['nuts', 'dairy', 'gluten']
  dietaryTags: [String],     // e.g., ['vegetarian', 'vegan']

  description: { type: String, default: '' },
  imageUrl: { type: String, default: '' },

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Auto-update `updatedAt` field
foodSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Food', foodSchema);
