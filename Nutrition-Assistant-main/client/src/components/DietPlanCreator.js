import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './DietPlanCreator.css';

const DietPlanCreator = ({ onClose, onDietPlanCreated, user }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days from now
    goals: [],
    restrictions: []
  });
  
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recommendation, setRecommendation] = useState(null);
  const [showRecommendation, setShowRecommendation] = useState(false);

  useEffect(() => {
    fetchFoods();
  }, []);

  const fetchFoods = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/foods', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFoods(response.data);
    } catch (error) {
      console.error('Error fetching foods:', error);
    }
  };

  const getRecommendedDietPlan = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/diet-plans/recommend', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setRecommendation(response.data);
      setShowRecommendation(true);
    } catch (error) {
      setError(error.response?.data?.message || 'Error generating recommendation');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      setError('Please enter a diet plan name');
      return;
    }

    if (!recommendation) {
      setError('Please get an AI recommendation first before creating the diet plan');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const dietPlanData = {
        ...formData,
        targetCalories: recommendation?.targetCalories || 2000,
        targetCarbohydrates: recommendation?.targetCarbohydrates || 50,
        targetProteins: recommendation?.targetProteins || 20,
        targetFats: recommendation?.targetFats || 30,
        meals: recommendation?.meals || []
      };

      await axios.post('http://localhost:5000/api/diet-plans', dietPlanData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      onDietPlanCreated();
      onClose();
    } catch (error) {
      console.error('Diet plan creation error:', error);
      setError(error.response?.data?.message || 'Error creating diet plan');
    } finally {
      setLoading(false);
    }
  };

  const goalOptions = [
    'weight_loss',
    'muscle_gain', 
    'maintenance',
    'improve_health',
    'increase_energy'
  ];

  const restrictionOptions = [
    'vegetarian',
    'vegan',
    'gluten_free',
    'dairy_free',
    'low_carb',
    'low_fat',
    'keto',
    'paleo'
  ];

  const formatGoalLabel = (goal) => {
    return goal.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <div className="diet-plan-creator-overlay">
      <div className="diet-plan-creator-modal">
        {/* Header */}
        <div className="diet-plan-creator-header">
          <h2>📋 Create Diet Plan</h2>
          <button onClick={onClose} className="close-btn">×</button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="diet-plan-creator-form">
          {/* Basic Information */}
          <div className="form-section">
            <h3>Basic Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Plan Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., My Weight Loss Plan"
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe your diet plan goals..."
                  rows="3"
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                />
              </div>
            </div>
          </div>

          {/* Goals */}
          <div className="form-section">
            <h3>Health Goals</h3>
            <div className="checkbox-group">
              {goalOptions.map(goal => (
                <label key={goal} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={formData.goals.includes(goal)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData(prev => ({ ...prev, goals: [...prev.goals, goal] }));
                      } else {
                        setFormData(prev => ({ ...prev, goals: prev.goals.filter(g => g !== goal) }));
                      }
                    }}
                  />
                  <span>{formatGoalLabel(goal)}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Dietary Restrictions */}
          <div className="form-section">
            <h3>Dietary Restrictions</h3>
            <div className="checkbox-group">
              {restrictionOptions.map(restriction => (
                <label key={restriction} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={formData.restrictions.includes(restriction)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData(prev => ({ ...prev, restrictions: [...prev.restrictions, restriction] }));
                      } else {
                        setFormData(prev => ({ ...prev, restrictions: prev.restrictions.filter(r => r !== restriction) }));
                      }
                    }}
                  />
                  <span>{formatGoalLabel(restriction)}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Recommendation Section */}
          <div className="form-section">
            <h3>AI Recommendation</h3>
            <p className="recommendation-info">
              Get a personalized diet plan based on your profile (age: {user?.age}, weight: {user?.weight}kg, height: {user?.height}cm, activity: {user?.activityLevel})
            </p>
            
            {!showRecommendation ? (
              <button
                type="button"
                onClick={getRecommendedDietPlan}
                className="recommend-btn"
                disabled={loading}
              >
                {loading ? 'Generating...' : '🎯 Get AI Recommendation'}
              </button>
            ) : (
                             <div className="recommendation-display">
                 <h4>Your Personalized Plan</h4>
                 <div className="recommendation-stats">
                   <div className="stat-item">
                     <span className="stat-label">Daily Calories</span>
                     <span className="stat-value">{recommendation?.targetCalories || 0} kcal</span>
                   </div>
                   <div className="stat-item">
                     <span className="stat-label">Carbs</span>
                     <span className="stat-value">{recommendation?.targetCarbohydrates || 0}g</span>
                   </div>
                   <div className="stat-item">
                     <span className="stat-label">Protein</span>
                     <span className="stat-value">{recommendation?.targetProteins || 0}g</span>
                   </div>
                   <div className="stat-item">
                     <span className="stat-label">Fat</span>
                     <span className="stat-value">{recommendation?.targetFats || 0}g</span>
                   </div>
                 </div>
                
                <div className="sample-meals">
                  <h5>Sample Meals</h5>
                  {recommendation.meals && recommendation.meals.slice(0, 3).map((meal, index) => (
                    <div key={index} className="sample-meal">
                      <h6>{meal.mealType.charAt(0).toUpperCase() + meal.mealType.slice(1)}</h6>
                      <ul>
                        {meal.foods && meal.foods.slice(0, 3).map((food, foodIndex) => (
                          <li key={foodIndex}>
                            {foods.find(f => f._id === food.foodId)?.name || 'Food'} ({food.quantity}g)
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button type="button" onClick={onClose} className="cancel-btn">
              Cancel
            </button>
            <button type="submit" className="save-btn" disabled={loading || !recommendation}>
              {loading ? 'Creating...' : !recommendation ? 'Get Recommendation First' : 'Create Diet Plan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DietPlanCreator; 