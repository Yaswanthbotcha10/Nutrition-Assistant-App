const express = require('express');
const router = express.Router();
const dietPlanController = require('../controllers/dietPlanController');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Create a new diet plan
router.post('/', dietPlanController.createDietPlan);

// Get all diet plans for the authenticated user
router.get('/', dietPlanController.getUserDietPlans);

// Generate recommended diet plan
router.post('/recommend', dietPlanController.generateRecommendedDietPlan);

// Get diet plan adherence
router.get('/:dietPlanId/adherence', dietPlanController.getDietPlanAdherence);

// Get a specific diet plan
router.get('/:dietPlanId', dietPlanController.getDietPlan);

// Update a diet plan
router.put('/:dietPlanId', dietPlanController.updateDietPlan);

// Delete a diet plan
router.delete('/:dietPlanId', dietPlanController.deleteDietPlan);

module.exports = router; 