

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Home.css';
import MealLogger from './MealLogger';
import DietPlanCreator from './DietPlanCreator';
import FoodAdder from './FoodAdder';
import ReportsViewer from './ReportsViewer';

const Home = () => {
  const [user, setUser] = useState(null);
  const [dailyNutrition, setDailyNutrition] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [showMealLogger, setShowMealLogger] = useState(false);
  const [showDietPlanCreator, setShowDietPlanCreator] = useState(false);
  const [showFoodAdder, setShowFoodAdder] = useState(false);
  const [showReportsViewer, setShowReportsViewer] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.get('http://localhost:5000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });

      setUser(response.data);
      fetchDailyNutrition();
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const fetchDailyNutrition = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/meals/daily-nutrition', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDailyNutrition(response.data);
    } catch (error) {
      console.error('Error fetching daily nutrition:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleMealAdded = () => {
    fetchDailyNutrition();
  };

  const handleDietPlanCreated = () => {
    // Refresh any diet plan related data if needed
    console.log('Diet plan created successfully!');
  };

  const handleFoodAdded = () => {
    // Refresh food data if needed
    console.log('Food added successfully!');
  };

  const calculateBMI = () => {
    if (!user) return null;
    const heightInMeters = user.height / 100;
    return (user.weight / (heightInMeters * heightInMeters)).toFixed(1);
  };

  const getBMICategory = (bmi) => {
    if (bmi < 18.5) return { category: 'Underweight', color: '#ff6b6b' };
    if (bmi < 25) return { category: 'Normal weight', color: '#51cf66' };
    if (bmi < 30) return { category: 'Overweight', color: '#ffd43b' };
    return { category: 'Obese', color: '#ff6b6b' };
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your nutrition dashboard...</p>
      </div>
    );
  }

  const bmi = calculateBMI();
  const bmiInfo = bmi ? getBMICategory(bmi) : null;

  return (
    <div className="home-container">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <h1>🌿 Nutrition Assistant</h1>
          <div className="user-info">
            <span>Welcome, {user?.username}!</span>
            <button onClick={handleLogout} className="logout-btn">Log Out</button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="nav-tabs">
        <button 
          className={`tab ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          📊 Dashboard
        </button>
        <button 
          className={`tab ${activeTab === 'meals' ? 'active' : ''}`}
          onClick={() => setActiveTab('meals')}
        >
          🍽️ Meals
        </button>
        <button 
          className={`tab ${activeTab === 'diet-plans' ? 'active' : ''}`}
          onClick={() => setActiveTab('diet-plans')}
        >
          📋 Diet Plans
        </button>
        <button 
          className={`tab ${activeTab === 'foods' ? 'active' : ''}`}
          onClick={() => setActiveTab('foods')}
        >
          🥗 Foods
        </button>
        <button 
          className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          👤 Profile
        </button>
      </nav>

              {/* Main Content */}
        <main className="main-content">
          {activeTab === 'dashboard' && (
                        <DashboardTab
              user={user}
              dailyNutrition={dailyNutrition} 
              bmi={bmi} 
              bmiInfo={bmiInfo}
              onLogMeal={() => setShowMealLogger(true)}
              onCreateDietPlan={() => setShowDietPlanCreator(true)}
              onAddFood={() => setShowFoodAdder(true)}
              onViewReports={() => setShowReportsViewer(true)}
            />
          )}
          {activeTab === 'meals' && <MealsTab />}
          {activeTab === 'diet-plans' && <DietPlansTab setShowDietPlanCreator={setShowDietPlanCreator} />}
          {activeTab === 'foods' && <FoodsTab setShowFoodAdder={setShowFoodAdder} />}
          {activeTab === 'profile' && <ProfileTab user={user} />}
        </main>

        {/* Meal Logger Modal */}
        {showMealLogger && (
          <MealLogger 
            onClose={() => setShowMealLogger(false)}
            onMealAdded={handleMealAdded}
          />
        )}

        {/* Diet Plan Creator Modal */}
        {showDietPlanCreator && (
          <DietPlanCreator 
            onClose={() => setShowDietPlanCreator(false)}
            onDietPlanCreated={handleDietPlanCreated}
            user={user}
          />
        )}

        {/* Food Adder Modal */}
        {showFoodAdder && (
          <FoodAdder 
            onClose={() => setShowFoodAdder(false)}
            onFoodAdded={handleFoodAdded}
          />
        )}

        {/* Reports Viewer Modal */}
        {showReportsViewer && (
          <ReportsViewer 
            onClose={() => setShowReportsViewer(false)}
            user={user}
          />
        )}
    </div>
  );
};

// Nutrition Progress Bar Component
const NutritionProgress = ({ label, value, goal, unit, color }) => {
  const percentage = goal > 0 ? Math.min((value / goal) * 100, 100) : 0;

  return (
    <div className="nutrition-progress-item">
      <div className="progress-info">
        <span className="progress-label">{label}</span>
        <span className="progress-value">{value} / {goal}{unit}</span>
      </div>
      <div className="progress-bar-background">
        <div 
          className="progress-bar-foreground" 
          style={{ width: `${percentage}%`, backgroundColor: color }}
        ></div>
      </div>
    </div>
  );
};

// Dashboard Tab Component
const DashboardTab = ({ user, dailyNutrition, bmi, bmiInfo, onLogMeal, onCreateDietPlan, onAddFood, onViewReports }) => {
  // Define daily goals. In a real app, these would come from the user's active diet plan or profile.
  const dailyGoals = {
    calories: 2000,
    carbohydrates: 250,
    proteins: 150,
    fats: 70,
  };

  return (
    <div className="dashboard">
      {/* Welcome Banner */}
      <div className="welcome-banner">
        <h2>Hello, {user?.username}!</h2>
        <p>Here's your summary for today. Keep up the great work!</p>
      </div>

      <div className="dashboard-grid">
        {/* User Stats */}
        <div className="card user-stats">
          <h3>📊 Your Stats</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-label">Age</span>
              <span className="stat-value">{user?.age} years</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Weight</span>
              <span className="stat-value">{user?.weight} kg</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Height</span>
              <span className="stat-value">{user?.height} cm</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">BMI</span>
              <span className="stat-value" style={{ color: bmiInfo?.color }}>
                {bmi} ({bmiInfo?.category})
              </span>
            </div>
          </div>
        </div>

        {/* Daily Nutrition Summary */}
        <div className="card nutrition-summary">
          <h3>🍎 Today's Nutrition</h3>
          {dailyNutrition ? (
            <div className="nutrition-progress-bars">
              <NutritionProgress 
                label="Calories" 
                value={dailyNutrition.totals.calories} 
                goal={dailyGoals.calories} 
                unit="kcal"
                color="#e53e3e"
              />
              <NutritionProgress 
                label="Carbs" 
                value={dailyNutrition.totals.carbohydrates} 
                goal={dailyGoals.carbohydrates} 
                unit="g"
                color="#4299e1"
              />
              <NutritionProgress 
                label="Protein" 
                value={dailyNutrition.totals.proteins} 
                goal={dailyGoals.proteins} 
                unit="g"
                color="#48bb78"
              />
              <NutritionProgress 
                label="Fat" 
                value={dailyNutrition.totals.fats} 
                goal={dailyGoals.fats} 
                unit="g"
                color="#ed8936"
              />
            </div>
          ) : (
            <p className="no-meals-message">
              No meals logged today. <a href="#!" onClick={onLogMeal}>Log your first meal!</a>
            </p>
          )}
        </div>

                  {/* Quick Actions */}
          <div className="card quick-actions">
            <h3>🚀 Quick Actions</h3>
            <div className="action-buttons">
              <button className="action-btn" onClick={onLogMeal}>➕ Log Meal</button>
              <button className="action-btn" onClick={onCreateDietPlan}>📋 Create Diet Plan</button>
              <button className="action-btn" onClick={onAddFood}>🥗 Add Food</button>
              <button className="action-btn" onClick={onViewReports}>📊 View Reports</button>
            </div>
          </div>

        {/* Health Tips */}
        <div className="card health-tips">
          <h3>✨ Health Tips</h3>
          <ul className="tips-list">
            <li>Stay hydrated! Drink at least 8 glasses of water daily</li>
            <li>Include protein in every meal for better satiety</li>
            <li>Eat a variety of colorful fruits and vegetables</li>
            <li>Don't skip breakfast - it kickstarts your metabolism</li>
            <li>Practice portion control and mindful eating</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

// Placeholder components for other tabs
const MealsTab = () => {
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showMealDetails, setShowMealDetails] = useState(null);
  const [editMeal, setEditMeal] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');
  const [foodsList, setFoodsList] = useState([]);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchMeals();
    // eslint-disable-next-line
  }, [selectedDate, filterType]);

  useEffect(() => {
    if (editMeal) fetchFoodsList();
    // eslint-disable-next-line
  }, [editMeal]);

  const fetchMeals = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`http://localhost:5000/api/meals?date=${selectedDate}&mealType=${filterType === 'all' ? '' : filterType}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMeals(response.data);
    } catch (error) {
      setError('Error loading meals. Please try again.');
      setMeals(getMockMeals());
    } finally {
      setLoading(false);
    }
  };

  const fetchFoodsList = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/foods', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFoodsList(response.data);
    } catch (err) {
      setFoodsList([]);
    }
  };

  const getMockMeals = () => {
    return [
      {
        _id: '1',
        name: 'Protein Power Breakfast',
        mealType: 'breakfast',
        date: '2024-01-15',
        totalCalories: 450,
        totalCarbohydrates: 35,
        totalProteins: 25,
        totalFats: 20,
        foods: [
          { foodName: 'Oatmeal', quantity: 100, calories: 150 },
          { foodName: 'Banana', quantity: 120, calories: 105 },
          { foodName: 'Greek Yogurt', quantity: 150, calories: 195 }
        ],
        notes: 'Great start to the day!'
      },
      {
        _id: '2',
        name: 'Healthy Lunch Bowl',
        mealType: 'lunch',
        date: '2024-01-15',
        totalCalories: 650,
        totalCarbohydrates: 45,
        totalProteins: 35,
        totalFats: 25,
        foods: [
          { foodName: 'Chicken Breast', quantity: 150, calories: 248 },
          { foodName: 'Brown Rice', quantity: 100, calories: 110 },
          { foodName: 'Broccoli', quantity: 100, calories: 55 },
          { foodName: 'Avocado', quantity: 50, calories: 80 }
        ],
        notes: 'Perfect post-workout meal'
      },
      {
        _id: '3',
        name: 'Light Dinner',
        mealType: 'dinner',
        date: '2024-01-15',
        totalCalories: 550,
        totalCarbohydrates: 30,
        totalProteins: 40,
        totalFats: 30,
        foods: [
          { foodName: 'Salmon', quantity: 120, calories: 250 },
          { foodName: 'Sweet Potato', quantity: 100, calories: 103 },
          { foodName: 'Spinach', quantity: 50, calories: 23 }
        ],
        notes: 'Omega-3 rich dinner'
      }
    ];
  };

  const handleDeleteMeal = async (mealId) => {
    if (!window.confirm('Are you sure you want to delete this meal?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/meals/${mealId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchMeals();
    } catch (error) {
      console.error('Error deleting meal:', error);
      setError('Error deleting meal. Please try again.');
    }
  };

  const filteredMeals = meals.filter(meal => 
    meal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    meal.mealType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getMealTypeIcon = (type) => {
    const icons = {
      breakfast: '🌅',
      lunch: '☀️',
      dinner: '🌙',
      snack: '🍎'
    };
    return icons[type] || '🍽️';
  };

  const getMealTypeColor = (type) => {
    const colors = {
      breakfast: '#ffd43b',
      lunch: '#51cf66',
      dinner: '#4299e1',
      snack: '#ff6b6b'
    };
    return colors[type] || '#718096';
  };

  if (loading) {
    return (
      <div className="tab-content">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your meals...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="tab-content meals-tab">
      <div className="meals-header">
        <h2>🍽️ Meal Management</h2>
        <div className="meals-controls">
          <div className="search-filter">
            <input
              type="text"
              placeholder="Search meals..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Meals</option>
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snack">Snacks</option>
            </select>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="date-input"
            />
          </div>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="meals-content">
        {filteredMeals.length === 0 ? (
          <div className="no-meals">
            <div className="no-meals-icon">🍽️</div>
            <h3>No meals found</h3>
            <p>Try adjusting your search or date filter</p>
          </div>
        ) : (
          <div className="meals-grid">
            {filteredMeals.map(meal => (
              <div key={meal._id} className="meal-card">
                <div className="meal-header">
                  <div className="meal-type" style={{ backgroundColor: getMealTypeColor(meal.mealType) }}>
                    {getMealTypeIcon(meal.mealType)}
                  </div>
                  <div className="meal-info">
                    <h3>{meal.name}</h3>
                    <p className="meal-date">{new Date(meal.date).toLocaleDateString()}</p>
                  </div>
                  <div className="meal-actions">
                    <button 
                      onClick={() => setShowMealDetails(meal)}
                      className="action-btn view-btn"
                    >
                      👁️
                    </button>
                    <button 
                      onClick={() => setEditMeal(meal)}
                      className="action-btn edit-btn"
                    >
                      ✏️
                    </button>
                    <button 
                      onClick={() => handleDeleteMeal(meal._id)}
                      className="action-btn delete-btn"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                <div className="meal-nutrition">
                  <div className="nutrition-item">
                    <span className="nutrition-label">Calories</span>
                    <span className="nutrition-value">{meal.totalCalories} kcal</span>
                  </div>
                  <div className="nutrition-item">
                    <span className="nutrition-label">Carbs</span>
                    <span className="nutrition-value">{meal.totalCarbohydrates}g</span>
                  </div>
                  <div className="nutrition-item">
                    <span className="nutrition-label">Protein</span>
                    <span className="nutrition-value">{meal.totalProteins}g</span>
                  </div>
                  <div className="nutrition-item">
                    <span className="nutrition-label">Fat</span>
                    <span className="nutrition-value">{meal.totalFats}g</span>
                  </div>
                </div>

                <div className="meal-foods">
                  <h4>Foods ({meal.foods.length})</h4>
                  <div className="foods-list">
                    {meal.foods.slice(0, 3).map((food, index) => (
                      <span key={index} className="food-tag">
                        {food.foodName} ({food.quantity}g)
                      </span>
                    ))}
                    {meal.foods.length > 3 && (
                      <span className="food-tag more">+{meal.foods.length - 3} more</span>
                    )}
                  </div>
                </div>

                {meal.notes && (
                  <div className="meal-notes">
                    <p>"{meal.notes}"</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Meal Details Modal */}
      {showMealDetails && (
        <div className="meal-details-overlay">
          <div className="meal-details-modal">
            <div className="meal-details-header">
              <h2>{showMealDetails.name}</h2>
              <button onClick={() => setShowMealDetails(null)} className="close-btn">×</button>
            </div>
            
            <div className="meal-details-content">
              <div className="meal-details-info">
                <div className="detail-item">
                  <span className="detail-label">Date:</span>
                  <span className="detail-value">{new Date(showMealDetails.date).toLocaleDateString()}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Type:</span>
                  <span className="detail-value">{showMealDetails.mealType.charAt(0).toUpperCase() + showMealDetails.mealType.slice(1)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Total Calories:</span>
                  <span className="detail-value">{showMealDetails.totalCalories} kcal</span>
                </div>
              </div>

              <div className="meal-details-nutrition">
                <h3>Nutrition Summary</h3>
                <div className="nutrition-grid">
                  <div className="nutrition-card">
                    <span className="nutrition-label">Carbohydrates</span>
                    <span className="nutrition-value">{showMealDetails.totalCarbohydrates}g</span>
                  </div>
                  <div className="nutrition-card">
                    <span className="nutrition-label">Protein</span>
                    <span className="nutrition-value">{showMealDetails.totalProteins}g</span>
                  </div>
                  <div className="nutrition-card">
                    <span className="nutrition-label">Fat</span>
                    <span className="nutrition-value">{showMealDetails.totalFats}g</span>
                  </div>
                </div>
              </div>

              <div className="meal-details-foods">
                <h3>Food Items</h3>
                <div className="foods-detail-list">
                  {showMealDetails.foods.map((food, index) => (
                    <div key={index} className="food-detail-item">
                      <div className="food-detail-info">
                        <span className="food-name">{food.foodName}</span>
                        <span className="food-quantity">{food.quantity}g</span>
                      </div>
                      <span className="food-calories">{food.calories} kcal</span>
                    </div>
                  ))}
                </div>
              </div>

              {showMealDetails.notes && (
                <div className="meal-details-notes">
                  <h3>Notes</h3>
                  <p>{showMealDetails.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {editMeal && (
        <div className="meal-edit-overlay">
          <div className="meal-edit-modal">
            <div className="modal-header">
              <h2>Edit Meal</h2>
              <button className="close-btn" onClick={() => setEditMeal(null)}>×</button>
            </div>
            <div className="modal-content">
              {editError && <div className="error-message">{editError}</div>}
              <div className="form-group">
                <label>Name</label>
                <input value={editMeal.name} onChange={e => setEditMeal({ ...editMeal, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Meal Type</label>
                <select value={editMeal.mealType} onChange={e => setEditMeal({ ...editMeal, mealType: e.target.value })}>
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="snack">Snack</option>
                </select>
              </div>
              <div className="form-group">
                <label>Date</label>
                <input type="date" value={editMeal.date?.split('T')[0] || ''} onChange={e => setEditMeal({ ...editMeal, date: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Foods</label>
                {editMeal.foods.map((food, idx) => (
                  <div key={idx} className="food-edit-row">
                    <select
                      value={food.foodId || ''}
                      onChange={e => {
                        const selected = foodsList.find(f => f._id === e.target.value);
                        const updatedFoods = [...editMeal.foods];
                        updatedFoods[idx] = {
                          ...updatedFoods[idx],
                          foodId: selected?._id,
                          foodName: selected?.name,
                        };
                        setEditMeal({ ...editMeal, foods: updatedFoods });
                      }}
                    >
                      <option value="">Select food</option>
                      {foodsList.map(f => (
                        <option key={f._id} value={f._id}>{f.name}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      value={food.quantity}
                      onChange={e => {
                        const updatedFoods = [...editMeal.foods];
                        updatedFoods[idx].quantity = Number(e.target.value);
                        setEditMeal({ ...editMeal, foods: updatedFoods });
                      }}
                      style={{ width: 60, marginLeft: 8 }}
                    />
                    <button onClick={() => {
                      const updatedFoods = editMeal.foods.filter((_, i) => i !== idx);
                      setEditMeal({ ...editMeal, foods: updatedFoods });
                    }}>Remove</button>
                  </div>
                ))}
                <button onClick={() => setEditMeal({ ...editMeal, foods: [...editMeal.foods, { foodId: '', foodName: '', quantity: 1 }] })}>+ Add Food</button>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea value={editMeal.notes || ''} onChange={e => setEditMeal({ ...editMeal, notes: e.target.value })} />
              </div>
              <div className="form-actions">
                <button className="primary-btn" onClick={async () => {
                  setEditLoading(true);
                  setEditError('');
                  try {
                    await axios.put(`http://localhost:5000/api/meals/${editMeal._id}`, editMeal, {
                      headers: { Authorization: `Bearer ${token}` }
                    });
                    setEditMeal(null);
                    fetchMeals();
                  } catch (err) {
                    setEditError('Failed to update meal.');
                  } finally {
                    setEditLoading(false);
                  }
                }} disabled={editLoading}>{editLoading ? 'Saving...' : 'Save'}</button>
                <button onClick={() => setEditMeal(null)} disabled={editLoading}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const DietPlansTab = ({ setShowDietPlanCreator }) => {
  const [dietPlans, setDietPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDetails, setShowDetails] = useState(null);
  const [editPlan, setEditPlan] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');
  const [refresh, setRefresh] = useState(false);
  const [setActiveLoading, setSetActiveLoading] = useState(false);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchDietPlans();
    // eslint-disable-next-line
  }, [refresh]);

  const fetchDietPlans = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get('http://localhost:5000/api/diet-plans', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDietPlans(response.data);
    } catch (err) {
      setError('Failed to load diet plans.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (planId) => {
    if (!window.confirm('Are you sure you want to delete this diet plan?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/diet-plans/${planId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRefresh(r => !r);
    } catch (err) {
      alert('Failed to delete diet plan.');
    }
  };

  const handleSetActive = async (planId) => {
    setSetActiveLoading(true);
    try {
      // Set all plans inactive, then set selected plan active
      await axios.put(`http://localhost:5000/api/diet-plans/${planId}`, { isActive: true }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Optionally, backend should handle setting others inactive
      setRefresh(r => !r);
    } catch (err) {
      alert('Failed to set plan as active.');
    } finally {
      setSetActiveLoading(false);
    }
  };

  // Mock adherence value generator
  const getMockAdherence = (plan) => {
    // For demo, random between 70-95%
    return Math.floor(70 + Math.random() * 25);
  };

  return (
    <div className="tab-content">
      <div className="diet-plans-header">
        <h2>Diet Plans</h2>
        <button className="primary-btn" onClick={() => setShowDietPlanCreator(true)}>+ Create Diet Plan</button>
      </div>
      {loading ? (
        <div className="loading-spinner" style={{marginTop: 40}}></div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : dietPlans.length === 0 ? (
        <div className="empty-message">No diet plans found. Create your first plan!</div>
      ) : (
        <div className="diet-plans-list">
          {dietPlans.map(plan => (
            <div className={`diet-plan-card${plan.isActive ? ' active' : ''}`} key={plan._id}>
              <div className="diet-plan-main">
                <h3>{plan.name} {plan.isActive && <span className="active-badge">Active</span>}</h3>
                <p className="plan-desc">{plan.description}</p>
                <div className="plan-dates">{new Date(plan.startDate).toLocaleDateString()} - {new Date(plan.endDate).toLocaleDateString()}</div>
                <div className="plan-goals"><strong>Goals:</strong> {plan.goals?.join(', ') || 'None'}</div>
                <div className="plan-macros">
                  <span><strong>Calories:</strong> {plan.targetCalories || 0} kcal</span>
                  <span><strong>Carbs:</strong> {plan.targetCarbohydrates || 0}g</span>
                  <span><strong>Protein:</strong> {plan.targetProteins || 0}g</span>
                  <span><strong>Fat:</strong> {plan.targetFats || 0}g</span>
                </div>
                <div className="plan-adherence">
                  <span><strong>Adherence:</strong> {getMockAdherence(plan)}%</span>
                  <div className="adherence-bar" style={{width: '100%', background: '#eee', borderRadius: 4, marginTop: 4}}>
                    <div style={{width: `${getMockAdherence(plan)}%`, background: '#51cf66', height: 8, borderRadius: 4}}></div>
                  </div>
                </div>
                <div className="plan-actions">
                  <button onClick={() => setShowDetails(plan)}>View</button>
                  <button onClick={() => setEditPlan(plan)}>Edit</button>
                  {!plan.isActive && <button onClick={() => handleSetActive(plan._id)} disabled={setActiveLoading}>Set Active</button>}
                  <button className="danger-btn" onClick={() => handleDelete(plan._id)}>Delete</button>
                </div>
              </div>
              {showDetails && showDetails._id === plan._id && (
                <div className="diet-plan-details-overlay">
                  <div className="diet-plan-details-modal">
                    <div className="details-header">
                      <h2>{plan.name}</h2>
                      <button className="close-btn" onClick={() => setShowDetails(null)}>×</button>
                    </div>
                    <div className="details-content">
                      <div><strong>Description:</strong> {plan.description}</div>
                      <div><strong>Dates:</strong> {new Date(plan.startDate).toLocaleDateString()} - {new Date(plan.endDate).toLocaleDateString()}</div>
                      <div><strong>Goals:</strong> {plan.goals?.join(', ') || 'None'}</div>
                      <div><strong>Restrictions:</strong> {plan.restrictions?.join(', ') || 'None'}</div>
                      <div><strong>Target Calories:</strong> {plan.targetCalories || 0} kcal</div>
                      <div><strong>Carbs:</strong> {plan.targetCarbohydrates || 0}g</div>
                      <div><strong>Protein:</strong> {plan.targetProteins || 0}g</div>
                      <div><strong>Fat:</strong> {plan.targetFats || 0}g</div>
                      <div><strong>Meals:</strong>
                        <ul>
                          {plan.meals?.map((meal, idx) => (
                            <li key={idx}>
                              <strong>{meal.dayOfWeek} - {meal.mealType}:</strong> {meal.foods?.map(f => f.foodName).join(', ') || 'No foods'}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {editPlan && (
        <div className="diet-plan-edit-overlay">
          <div className="diet-plan-edit-modal">
            <div className="modal-header">
              <h2>Edit Diet Plan</h2>
              <button className="close-btn" onClick={() => setEditPlan(null)}>×</button>
            </div>
            <div className="modal-content">
              {editError && <div className="error-message">{editError}</div>}
              <div className="form-group">
                <label>Name</label>
                <input value={editPlan.name} onChange={e => setEditPlan({ ...editPlan, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={editPlan.description} onChange={e => setEditPlan({ ...editPlan, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Start Date</label>
                <input type="date" value={editPlan.startDate?.split('T')[0] || ''} onChange={e => setEditPlan({ ...editPlan, startDate: e.target.value })} />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input type="date" value={editPlan.endDate?.split('T')[0] || ''} onChange={e => setEditPlan({ ...editPlan, endDate: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Goals</label>
                <input value={editPlan.goals?.join(', ') || ''} onChange={e => setEditPlan({ ...editPlan, goals: e.target.value.split(',').map(g => g.trim()) })} placeholder="Comma separated" />
              </div>
              <div className="form-group">
                <label>Restrictions</label>
                <input value={editPlan.restrictions?.join(', ') || ''} onChange={e => setEditPlan({ ...editPlan, restrictions: e.target.value.split(',').map(r => r.trim()) })} placeholder="Comma separated" />
              </div>
              <div className="form-group">
                <label>Target Calories</label>
                <input type="number" value={editPlan.targetCalories || 0} onChange={e => setEditPlan({ ...editPlan, targetCalories: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Carbs (g)</label>
                <input type="number" value={editPlan.targetCarbohydrates || 0} onChange={e => setEditPlan({ ...editPlan, targetCarbohydrates: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Protein (g)</label>
                <input type="number" value={editPlan.targetProteins || 0} onChange={e => setEditPlan({ ...editPlan, targetProteins: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Fat (g)</label>
                <input type="number" value={editPlan.targetFats || 0} onChange={e => setEditPlan({ ...editPlan, targetFats: Number(e.target.value) })} />
              </div>
              <div className="form-actions">
                <button className="primary-btn" onClick={async () => {
                  setEditLoading(true);
                  setEditError('');
                  try {
                    await axios.put(`http://localhost:5000/api/diet-plans/${editPlan._id}`, editPlan, {
                      headers: { Authorization: `Bearer ${token}` }
                    });
                    setEditPlan(null);
                    setRefresh(r => !r);
                  } catch (err) {
                    setEditError('Failed to update diet plan.');
                  } finally {
                    setEditLoading(false);
                  }
                }} disabled={editLoading}>{editLoading ? 'Saving...' : 'Save'}</button>
                <button onClick={() => setEditPlan(null)} disabled={editLoading}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const FoodsTab = ({ setShowFoodAdder }) => {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedFood, setSelectedFood] = useState(null);
  const [editFood, setEditFood] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedAllergens, setSelectedAllergens] = useState([]);
  const token = localStorage.getItem('token');

  const DIETARY_TAGS = ['Vegetarian', 'Vegan', 'Gluten Free', 'Dairy Free'];
  const ALLERGENS = ['Milk', 'Eggs', 'Fish', 'Shellfish', 'Tree Nuts', 'Peanuts', 'Wheat', 'Soybeans', 'Sesame'];

  useEffect(() => {
    fetchFoods();
    // eslint-disable-next-line
  }, []);

  const fetchFoods = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get('http://localhost:5000/api/foods', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFoods(response.data);
    } catch (err) {
      setError('Failed to load foods.');
    } finally {
      setLoading(false);
    }
  };

  const handleTagChange = (tag) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };
  const handleAllergenChange = (allergen) => {
    setSelectedAllergens(prev => prev.includes(allergen) ? prev.filter(a => a !== allergen) : [...prev, allergen]);
  };

  const filteredFoods = foods.filter(food => {
    const matchesSearch = food.name.toLowerCase().includes(search.toLowerCase()) ||
      (food.category && food.category.toLowerCase().includes(search.toLowerCase()));
    const matchesTags = selectedTags.length === 0 || (food.dietaryTags && selectedTags.every(tag => food.dietaryTags.includes(tag)));
    const matchesAllergens = selectedAllergens.length === 0 || (food.allergens && selectedAllergens.every(allergen => food.allergens.includes(allergen)));
    return matchesSearch && matchesTags && matchesAllergens;
  });

  const handleDeleteFood = async (foodId) => {
    if (!window.confirm('Are you sure you want to delete this food?')) return;
    setDeleteLoading(true);
    try {
      await axios.delete(`http://localhost:5000/api/foods/${foodId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchFoods();
    } catch (err) {
      alert('Failed to delete food.');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="tab-content">
      <div className="foods-header">
        <h2>Food Database</h2>
        <button className="primary-btn" onClick={() => setShowFoodAdder(true)}>+ Add Food</button>
      </div>
      <div className="filters-section" style={{marginBottom: 16}}>
        <div className="filter-group">
          <span>Dietary Tags:</span>
          {DIETARY_TAGS.map(tag => (
            <label key={tag} style={{marginLeft: 8}}>
              <input
                type="checkbox"
                checked={selectedTags.includes(tag)}
                onChange={() => handleTagChange(tag)}
              />
              {tag}
            </label>
          ))}
        </div>
        <div className="filter-group" style={{marginLeft: 24}}>
          <span>Allergens:</span>
          {ALLERGENS.map(allergen => (
            <label key={allergen} style={{marginLeft: 8}}>
              <input
                type="checkbox"
                checked={selectedAllergens.includes(allergen)}
                onChange={() => handleAllergenChange(allergen)}
              />
              {allergen}
            </label>
          ))}
        </div>
      </div>
      <input
        type="text"
        className="search-input"
        placeholder="Search foods by name or category..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{marginBottom: 16, width: '100%'}}
      />
      {loading ? (
        <div className="loading-spinner" style={{marginTop: 40}}></div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : filteredFoods.length === 0 ? (
        <div className="empty-message">No foods found.</div>
      ) : (
        <div className="foods-list">
          {filteredFoods.map(food => (
            <div className="food-card" key={food._id}>
              <div className="food-main" onClick={() => setSelectedFood(food)}>
                <h3>{food.name}</h3>
                <div className="food-category">{food.category}</div>
                <div className="food-macros">
                  <span><strong>Calories:</strong> {food.calories || 0} kcal</span>
                  <span><strong>Carbs:</strong> {food.carbohydrates || 0}g</span>
                  <span><strong>Protein:</strong> {food.proteins || 0}g</span>
                  <span><strong>Fat:</strong> {food.fats || 0}g</span>
                </div>
              </div>
              <div className="food-actions">
                <button onClick={() => setEditFood(food)}>Edit</button>
                <button className="danger-btn" onClick={() => handleDeleteFood(food._id)} disabled={deleteLoading}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {selectedFood && (
        <div className="food-details-overlay">
          <div className="food-details-modal">
            <div className="details-header">
              <h2>{selectedFood.name}</h2>
              <button className="close-btn" onClick={() => setSelectedFood(null)}>×</button>
            </div>
            <div className="details-content">
              <div><strong>Category:</strong> {selectedFood.category}</div>
              <div><strong>Description:</strong> {selectedFood.description}</div>
              <div><strong>Serving Size:</strong> {selectedFood.servingSize} {selectedFood.servingUnit}</div>
              <div><strong>Calories:</strong> {selectedFood.calories} kcal</div>
              <div><strong>Carbs:</strong> {selectedFood.carbohydrates}g</div>
              <div><strong>Protein:</strong> {selectedFood.proteins}g</div>
              <div><strong>Fat:</strong> {selectedFood.fats}g</div>
              <div><strong>Fiber:</strong> {selectedFood.fiber}g</div>
              <div><strong>Sugar:</strong> {selectedFood.sugar}g</div>
              <div><strong>Sodium:</strong> {selectedFood.sodium}mg</div>
              <div><strong>Cholesterol:</strong> {selectedFood.cholesterol}mg</div>
              <div><strong>Vitamins:</strong> A: {selectedFood.vitaminA} IU, C: {selectedFood.vitaminC} mg, D: {selectedFood.vitaminD} IU, E: {selectedFood.vitaminE} mg, K: {selectedFood.vitaminK} mcg</div>
              <div><strong>Minerals:</strong> Ca: {selectedFood.calcium} mg, Fe: {selectedFood.iron} mg, Mg: {selectedFood.magnesium} mg, P: {selectedFood.phosphorus} mg, K: {selectedFood.potassium} mg, Zn: {selectedFood.zinc} mg</div>
              <div><strong>Allergens:</strong> {selectedFood.allergens?.join(', ') || 'None'}</div>
              <div><strong>Dietary Tags:</strong> {selectedFood.dietaryTags?.join(', ') || 'None'}</div>
            </div>
          </div>
        </div>
      )}
      {editFood && (
        <div className="food-edit-overlay">
          <div className="food-edit-modal">
            <div className="modal-header">
              <h2>Edit Food</h2>
              <button className="close-btn" onClick={() => setEditFood(null)}>×</button>
            </div>
            <div className="modal-content">
              {editError && <div className="error-message">{editError}</div>}
              <div className="form-group">
                <label>Name</label>
                <input value={editFood.name} onChange={e => setEditFood({ ...editFood, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Category</label>
                <input value={editFood.category} onChange={e => setEditFood({ ...editFood, category: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={editFood.description} onChange={e => setEditFood({ ...editFood, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Serving Size</label>
                <input value={editFood.servingSize} onChange={e => setEditFood({ ...editFood, servingSize: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Serving Unit</label>
                <input value={editFood.servingUnit} onChange={e => setEditFood({ ...editFood, servingUnit: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Calories</label>
                <input type="number" value={editFood.calories || 0} onChange={e => setEditFood({ ...editFood, calories: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Carbohydrates (g)</label>
                <input type="number" value={editFood.carbohydrates || 0} onChange={e => setEditFood({ ...editFood, carbohydrates: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Proteins (g)</label>
                <input type="number" value={editFood.proteins || 0} onChange={e => setEditFood({ ...editFood, proteins: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Fats (g)</label>
                <input type="number" value={editFood.fats || 0} onChange={e => setEditFood({ ...editFood, fats: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Fiber (g)</label>
                <input type="number" value={editFood.fiber || 0} onChange={e => setEditFood({ ...editFood, fiber: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Sugar (g)</label>
                <input type="number" value={editFood.sugar || 0} onChange={e => setEditFood({ ...editFood, sugar: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Sodium (mg)</label>
                <input type="number" value={editFood.sodium || 0} onChange={e => setEditFood({ ...editFood, sodium: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Cholesterol (mg)</label>
                <input type="number" value={editFood.cholesterol || 0} onChange={e => setEditFood({ ...editFood, cholesterol: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Vitamin A (IU)</label>
                <input type="number" value={editFood.vitaminA || 0} onChange={e => setEditFood({ ...editFood, vitaminA: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Vitamin C (mg)</label>
                <input type="number" value={editFood.vitaminC || 0} onChange={e => setEditFood({ ...editFood, vitaminC: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Vitamin D (IU)</label>
                <input type="number" value={editFood.vitaminD || 0} onChange={e => setEditFood({ ...editFood, vitaminD: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Vitamin E (mg)</label>
                <input type="number" value={editFood.vitaminE || 0} onChange={e => setEditFood({ ...editFood, vitaminE: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Vitamin K (mcg)</label>
                <input type="number" value={editFood.vitaminK || 0} onChange={e => setEditFood({ ...editFood, vitaminK: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Calcium (mg)</label>
                <input type="number" value={editFood.calcium || 0} onChange={e => setEditFood({ ...editFood, calcium: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Iron (mg)</label>
                <input type="number" value={editFood.iron || 0} onChange={e => setEditFood({ ...editFood, iron: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Magnesium (mg)</label>
                <input type="number" value={editFood.magnesium || 0} onChange={e => setEditFood({ ...editFood, magnesium: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Phosphorus (mg)</label>
                <input type="number" value={editFood.phosphorus || 0} onChange={e => setEditFood({ ...editFood, phosphorus: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Potassium (mg)</label>
                <input type="number" value={editFood.potassium || 0} onChange={e => setEditFood({ ...editFood, potassium: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Zinc (mg)</label>
                <input type="number" value={editFood.zinc || 0} onChange={e => setEditFood({ ...editFood, zinc: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Allergens (comma separated)</label>
                <input value={editFood.allergens?.join(', ') || ''} onChange={e => setEditFood({ ...editFood, allergens: e.target.value.split(',').map(a => a.trim()) })} />
              </div>
              <div className="form-group">
                <label>Dietary Tags (comma separated)</label>
                <input value={editFood.dietaryTags?.join(', ') || ''} onChange={e => setEditFood({ ...editFood, dietaryTags: e.target.value.split(',').map(t => t.trim()) })} />
              </div>
              <div className="form-actions">
                <button className="primary-btn" onClick={async () => {
                  setEditLoading(true);
                  setEditError('');
                  try {
                    await axios.put(`http://localhost:5000/api/foods/${editFood._id}`, editFood, {
                      headers: { Authorization: `Bearer ${token}` }
                    });
                    setEditFood(null);
                    fetchFoods();
                  } catch (err) {
                    setEditError('Failed to update food.');
                  } finally {
                    setEditLoading(false);
                  }
                }} disabled={editLoading}>{editLoading ? 'Saving...' : 'Save'}</button>
                <button onClick={() => setEditFood(null)} disabled={editLoading}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ProfileTab = ({ user }) => {
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ ...user });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    setFormData({ ...user });
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setFormData((prev) => ({
        ...prev,
        [name]: prev[name]?.includes(value)
          ? prev[name].filter((v) => v !== value)
          : [...(prev[name] || []), value],
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await axios.put('http://localhost:5000/api/auth/me', formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuccess('Profile updated successfully!');
      setEditMode(false);
    } catch (err) {
      setError('Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="tab-content">
      <h2>Profile Settings</h2>
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
      {editMode ? (
        <div className="profile-edit-form">
          <div className="form-group">
            <label>Username</label>
            <input name="username" value={formData.username || ''} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input name="email" value={formData.email || ''} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Age</label>
            <input name="age" type="number" value={formData.age || ''} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Gender</label>
            <select name="gender" value={formData.gender || ''} onChange={handleChange}>
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label>Weight (kg)</label>
            <input name="weight" type="number" value={formData.weight || ''} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Height (cm)</label>
            <input name="height" type="number" value={formData.height || ''} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Activity Level</label>
            <select name="activityLevel" value={formData.activityLevel || ''} onChange={handleChange}>
              <option value="">Select</option>
              <option value="Sedentary (little or no exercise)">Sedentary (little or no exercise)</option>
              <option value="Lightly active (light exercise/sports 1-3 days/week)">Lightly active (light exercise/sports 1-3 days/week)</option>
              <option value="Moderately active (moderate exercise/sports 3-5 days/week)">Moderately active (moderate exercise/sports 3-5 days/week)</option>
              <option value="Very active (hard exercise/sports 6-7 days a week)">Very active (hard exercise/sports 6-7 days a week)</option>
              <option value="Super active (very hard exercise & physical job)">Super active (very hard exercise & physical job)</option>
            </select>
          </div>
          <div className="form-group">
            <label>Health Goals</label>
            <div className="checkbox-group">
              {['Weight Loss', 'Muscle Gain', 'Maintenance', 'Improve Health'].map(goal => (
                <label key={goal}>
                  <input
                    type="checkbox"
                    name="healthGoals"
                    value={goal}
                    checked={formData.healthGoals?.includes(goal) || false}
                    onChange={handleChange}
                  />
                  {goal}
                </label>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label>Dietary Preferences</label>
            <div className="checkbox-group">
              {['Vegetarian', 'Vegan', 'Gluten Free', 'Dairy Free'].map(pref => (
                <label key={pref}>
                  <input
                    type="checkbox"
                    name="dietaryPreferences"
                    value={pref}
                    checked={formData.dietaryPreferences?.includes(pref) || false}
                    onChange={handleChange}
                  />
                  {pref}
                </label>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label>Allergies</label>
            <input name="allergies" value={formData.allergies || ''} onChange={handleChange} placeholder="Comma separated" />
          </div>
          <div className="form-actions">
            <button className="primary-btn" onClick={handleSave} disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
            <button onClick={() => setEditMode(false)} disabled={loading}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="profile-info">
          <p><strong>Username:</strong> {user?.username}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Age:</strong> {user?.age}</p>
          <p><strong>Gender:</strong> {user?.gender}</p>
          <p><strong>Weight:</strong> {user?.weight} kg</p>
          <p><strong>Height:</strong> {user?.height} cm</p>
          <p><strong>Activity Level:</strong> {user?.activityLevel}</p>
          <p><strong>Health Goals:</strong> {user?.healthGoals?.join(', ') || 'None set'}</p>
          <p><strong>Dietary Preferences:</strong> {user?.dietaryPreferences?.join(', ') || 'None'}</p>
          <p><strong>Allergies:</strong> {user?.allergies || 'None'}</p>
          <button className="primary-btn" onClick={() => setEditMode(true)}>Edit</button>
        </div>
      )}
    </div>
  );
};

export default Home; 