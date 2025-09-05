const express = require('express');
const router = express.Router();
const mealController = require('../controllers/mealController');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Place this route BEFORE any route with :mealId
router.get('/reports', auth, mealController.getMealReports);

// Create a new meal
router.post('/', mealController.createMeal);

// Get all meals for the authenticated user
router.get('/', mealController.getUserMeals);

// Get daily nutrition summary
router.get('/daily-nutrition', mealController.getDailyNutrition);

// Get a specific meal
router.get('/:mealId', auth, mealController.getMeal);

// Update a meal
router.put('/:mealId', mealController.updateMeal);

// Delete a meal
router.delete('/:mealId', mealController.deleteMeal);

module.exports = router; 