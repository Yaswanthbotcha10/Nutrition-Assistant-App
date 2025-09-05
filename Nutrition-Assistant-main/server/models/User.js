const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  age: { type: Number, required: true },
  weight: { type: Number, required: true }, // in kg
  height: { type: Number, required: true }, // in cm
  gender: { 
    type: String, 
    required: true, 
    enum: ['male', 'female', 'other'] 
  },
  activityLevel: { 
    type: String, 
    required: true, 
    enum: ['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active'] 
  },
  dietaryPreferences: [String], // e.g., ['vegetarian', 'gluten-free']
  allergies: [String], // e.g., ['nuts', 'dairy']
  healthGoals: [String], // e.g., ['weight_loss', 'muscle_gain', 'maintenance']
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('User', userSchema);
