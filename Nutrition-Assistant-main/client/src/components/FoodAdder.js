import React, { useState } from 'react';
import axios from 'axios';
import './FoodAdder.css';

const FoodAdder = ({ onClose, onFoodAdded }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: 'other',
    calories: '',
    carbohydrates: '',
    proteins: '',
    fats: '',
    fiber: '',
    sugar: '',
    sodium: '',
    cholesterol: '',
    vitaminA: '',
    vitaminC: '',
    vitaminD: '',
    vitaminE: '',
    vitaminK: '',
    calcium: '',
    iron: '',
    magnesium: '',
    phosphorus: '',
    potassium: '',
    zinc: '',
    servingSize: '100',
    servingUnit: 'g',
    description: '',
    imageUrl: '',
    allergens: [],
    dietaryTags: []
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const categories = [
    'fruits',
    'vegetables', 
    'grains',
    'proteins',
    'dairy',
    'fats',
    'beverages',
    'snacks',
    'other'
  ];

  const allergenOptions = [
    'nuts',
    'dairy',
    'gluten',
    'soy',
    'eggs',
    'fish',
    'shellfish',
    'wheat'
  ];

  const dietaryTagOptions = [
    'vegetarian',
    'vegan',
    'gluten-free',
    'dairy-free',
    'organic',
    'non-gmo',
    'low-sodium',
    'low-sugar'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNumberInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value === '' ? '' : Number(value)
    }));
  };

  const handleCheckboxChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(item => item !== value)
        : [...prev[field], value]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.calories || !formData.carbohydrates || !formData.proteins || !formData.fats) {
      setError('Please fill in all required fields (name, calories, carbs, protein, fat)');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const foodData = {
        ...formData,
        category: formData.category.toLowerCase(),
        calories: Number(formData.calories),
        carbohydrates: Number(formData.carbohydrates),
        proteins: Number(formData.proteins),
        fats: Number(formData.fats),
        fiber: Number(formData.fiber) || 0,
        sugar: Number(formData.sugar) || 0,
        sodium: Number(formData.sodium) || 0,
        cholesterol: Number(formData.cholesterol) || 0,
        vitaminA: Number(formData.vitaminA) || 0,
        vitaminC: Number(formData.vitaminC) || 0,
        vitaminD: Number(formData.vitaminD) || 0,
        vitaminE: Number(formData.vitaminE) || 0,
        vitaminK: Number(formData.vitaminK) || 0,
        calcium: Number(formData.calcium) || 0,
        iron: Number(formData.iron) || 0,
        magnesium: Number(formData.magnesium) || 0,
        phosphorus: Number(formData.phosphorus) || 0,
        potassium: Number(formData.potassium) || 0,
        zinc: Number(formData.zinc) || 0,
        servingSize: Number(formData.servingSize)
      };

      await axios.post('http://localhost:5000/api/foods', foodData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      onFoodAdded();
      onClose();
    } catch (error) {
      console.error('Error adding food:', error);
      setError(error.response?.data?.message || 'Error adding food');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="food-adder-overlay">
      <div className="food-adder-modal">
        {/* Header */}
        <div className="food-adder-header">
          <h2>🥗 Add New Food</h2>
          <button onClick={onClose} className="close-btn">×</button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="food-adder-form">
          {/* Basic Information */}
          <div className="form-section">
            <h3>Basic Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Food Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Grilled Chicken Breast"
                  required
                />
              </div>
              <div className="form-group">
                <label>Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={e => setFormData(prev => ({ ...prev, category: e.target.value.toLowerCase() }))}
                  required
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe the food..."
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="url"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleInputChange}
                  placeholder="https://example.com/food-image.jpg"
                />
              </div>
            </div>
          </div>

          {/* Macronutrients */}
          <div className="form-section">
            <h3>Macronutrients (per 100g) *</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Calories (kcal) *</label>
                <input
                  type="number"
                  name="calories"
                  value={formData.calories}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                  required
                />
              </div>
              <div className="form-group">
                <label>Carbohydrates (g) *</label>
                <input
                  type="number"
                  name="carbohydrates"
                  value={formData.carbohydrates}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                  required
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Protein (g) *</label>
                <input
                  type="number"
                  name="proteins"
                  value={formData.proteins}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                  required
                />
              </div>
              <div className="form-group">
                <label>Fat (g) *</label>
                <input
                  type="number"
                  name="fats"
                  value={formData.fats}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                  required
                />
              </div>
            </div>
          </div>

          {/* Micronutrients */}
          <div className="form-section">
            <h3>Micronutrients (per 100g)</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Fiber (g)</label>
                <input
                  type="number"
                  name="fiber"
                  value={formData.fiber}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
              <div className="form-group">
                <label>Sugar (g)</label>
                <input
                  type="number"
                  name="sugar"
                  value={formData.sugar}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Sodium (mg)</label>
                <input
                  type="number"
                  name="sodium"
                  value={formData.sodium}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
              <div className="form-group">
                <label>Cholesterol (mg)</label>
                <input
                  type="number"
                  name="cholesterol"
                  value={formData.cholesterol}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
            </div>
          </div>

          {/* Vitamins */}
          <div className="form-section">
            <h3>Vitamins (per 100g)</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Vitamin A (IU)</label>
                <input
                  type="number"
                  name="vitaminA"
                  value={formData.vitaminA}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
              <div className="form-group">
                <label>Vitamin C (mg)</label>
                <input
                  type="number"
                  name="vitaminC"
                  value={formData.vitaminC}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Vitamin D (IU)</label>
                <input
                  type="number"
                  name="vitaminD"
                  value={formData.vitaminD}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
              <div className="form-group">
                <label>Vitamin E (mg)</label>
                <input
                  type="number"
                  name="vitaminE"
                  value={formData.vitaminE}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Vitamin K (mcg)</label>
                <input
                  type="number"
                  name="vitaminK"
                  value={formData.vitaminK}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
            </div>
          </div>

          {/* Minerals */}
          <div className="form-section">
            <h3>Minerals (per 100g)</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Calcium (mg)</label>
                <input
                  type="number"
                  name="calcium"
                  value={formData.calcium}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
              <div className="form-group">
                <label>Iron (mg)</label>
                <input
                  type="number"
                  name="iron"
                  value={formData.iron}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Magnesium (mg)</label>
                <input
                  type="number"
                  name="magnesium"
                  value={formData.magnesium}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
              <div className="form-group">
                <label>Phosphorus (mg)</label>
                <input
                  type="number"
                  name="phosphorus"
                  value={formData.phosphorus}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Potassium (mg)</label>
                <input
                  type="number"
                  name="potassium"
                  value={formData.potassium}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
              <div className="form-group">
                <label>Zinc (mg)</label>
                <input
                  type="number"
                  name="zinc"
                  value={formData.zinc}
                  onChange={handleNumberInputChange}
                  placeholder="0"
                  min="0"
                  step="0.1"
                />
              </div>
            </div>
          </div>

          {/* Serving Information */}
          <div className="form-section">
            <h3>Serving Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Serving Size</label>
                <input
                  type="number"
                  name="servingSize"
                  value={formData.servingSize}
                  onChange={handleNumberInputChange}
                  placeholder="100"
                  min="1"
                  step="1"
                />
              </div>
              <div className="form-group">
                <label>Serving Unit</label>
                <select
                  name="servingUnit"
                  value={formData.servingUnit}
                  onChange={handleInputChange}
                >
                  <option value="g">grams (g)</option>
                  <option value="ml">milliliters (ml)</option>
                  <option value="oz">ounces (oz)</option>
                  <option value="cup">cups</option>
                  <option value="tbsp">tablespoons (tbsp)</option>
                  <option value="tsp">teaspoons (tsp)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Allergens */}
          <div className="form-section">
            <h3>Allergens</h3>
            <div className="checkbox-group">
              {allergenOptions.map(allergen => (
                <label key={allergen} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={formData.allergens.includes(allergen)}
                    onChange={() => handleCheckboxChange('allergens', allergen)}
                  />
                  <span>{allergen.charAt(0).toUpperCase() + allergen.slice(1)}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Dietary Tags */}
          <div className="form-section">
            <h3>Dietary Tags</h3>
            <div className="checkbox-group">
              {dietaryTagOptions.map(tag => (
                <label key={tag} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={formData.dietaryTags.includes(tag)}
                    onChange={() => handleCheckboxChange('dietaryTags', tag)}
                  />
                  <span>{tag.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button type="button" onClick={onClose} className="cancel-btn">
              Cancel
            </button>
            <button type="submit" className="save-btn" disabled={loading}>
              {loading ? 'Adding...' : 'Add Food'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FoodAdder; 