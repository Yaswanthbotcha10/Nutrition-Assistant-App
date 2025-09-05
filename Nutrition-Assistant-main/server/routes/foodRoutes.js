const express = require('express');
const router = express.Router();
const {
  createFood,
  getFoods,
  getFoodById,
  updateFood,
  deleteFood
} = require('../controllers/foodController');

// Create a new food item
router.post('/', createFood);
// Get all food items
router.get('/', getFoods);
// Get a single food item by ID
router.get('/:id', getFoodById);
// Update a food item by ID
router.put('/:id', updateFood);
// Delete a food item by ID
router.delete('/:id', deleteFood);

module.exports = router; 