import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './MealLogger.css';

const MealLogger = ({ onClose, onMealAdded }) => {
  const [formData, setFormData] = useState({
    name: '',
    mealType: 'breakfast',
    date: new Date().toISOString().split('T')[0],
    foods: [],
    notes: ''
  });
  
  const [foods, setFoods] = useState([]);
  const [selectedFood, setSelectedFood] = useState('');
  const [quantity, setQuantity] = useState(100);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

  const handleAddFood = () => {
    if (!selectedFood || quantity <= 0) return;
    
    const food = foods.find(f => f._id === selectedFood);
    if (!food) return;

    const newFoodItem = {
      foodId: selectedFood,
      quantity: quantity,
      servingSize: food.servingSize,
      foodName: food.name,
      calories: Math.round((food.calories * quantity) / 100),
      carbs: Math.round((food.carbohydrates * quantity) / 100 * 10) / 10,
      proteins: Math.round((food.proteins * quantity) / 100 * 10) / 10,
      fats: Math.round((food.fats * quantity) / 100 * 10) / 10
    };

    setFormData(prev => ({
      ...prev,
      foods: [...prev.foods, newFoodItem]
    }));

    setSelectedFood('');
    setQuantity(100);
  };

  const handleRemoveFood = (index) => {
    setFormData(prev => ({
      ...prev,
      foods: prev.foods.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || formData.foods.length === 0) {
      setError('Please add a meal name and at least one food item');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const mealData = {
        ...formData,
        foods: formData.foods.map(food => ({
          foodId: food.foodId,
          quantity: food.quantity,
          servingSize: food.servingSize
        }))
      };

      await axios.post('http://localhost:5000/api/meals', mealData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      onMealAdded();
      onClose();
    } catch (error) {
      setError(error.response?.data?.message || 'Error creating meal');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotals = () => {
    return formData.foods.reduce((totals, food) => ({
      calories: totals.calories + food.calories,
      carbs: totals.carbs + food.carbs,
      proteins: totals.proteins + food.proteins,
      fats: totals.fats + food.fats
    }), { calories: 0, carbs: 0, proteins: 0, fats: 0 });
  };

  const totals = calculateTotals();

  return (
    <div className="meal-logger-overlay">
      <div className="meal-logger-modal">
        <div className="meal-logger-header">
          <h2>🍽️ Log New Meal</h2>
          <button onClick={onClose} className="close-btn">×</button>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="meal-logger-form">
          <div className="form-row">
            <div className="form-group">
              <label>Meal Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="e.g., Breakfast, Lunch, Dinner"
                required
              />
            </div>
            <div className="form-group">
              <label>Meal Type</label>
              <select
                value={formData.mealType}
                onChange={(e) => setFormData({...formData, mealType: e.target.value})}
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
              required
            />
          </div>

          <div className="add-food-section">
            <h3>Add Food Items</h3>
            <div className="add-food-form">
              <select
                value={selectedFood}
                onChange={(e) => setSelectedFood(e.target.value)}
                className="food-select"
              >
                <option value="">Select a food...</option>
                {foods.map(food => (
                  <option key={food._id} value={food._id}>
                    {food.name} ({food.calories} cal/100g)
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                placeholder="Quantity (g)"
                min="1"
                className="quantity-input"
              />
              <button type="button" onClick={handleAddFood} className="add-food-btn">
                Add Food
              </button>
            </div>
          </div>

          {formData.foods.length > 0 && (
            <div className="food-list">
              <h4>Added Foods:</h4>
              {formData.foods.map((food, index) => (
                <div key={index} className="food-item">
                  <span>{food.foodName} ({food.quantity}g)</span>
                  <span>{food.calories} cal</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFood(index)}
                    className="remove-food-btn"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          {totals.calories > 0 && (
            <div className="meal-totals">
              <h4>Meal Totals:</h4>
              <div className="totals-grid">
                <span>Calories: {totals.calories}</span>
                <span>Carbs: {totals.carbs}g</span>
                <span>Protein: {totals.proteins}g</span>
                <span>Fat: {totals.fats}g</span>
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Notes (Optional)</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              placeholder="Any notes about this meal..."
              rows="3"
            />
          </div>

          <div className="form-actions">
            <button type="button" onClick={onClose} className="cancel-btn">
              Cancel
            </button>
            <button type="submit" className="save-btn" disabled={loading}>
              {loading ? 'Saving...' : 'Save Meal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MealLogger; 