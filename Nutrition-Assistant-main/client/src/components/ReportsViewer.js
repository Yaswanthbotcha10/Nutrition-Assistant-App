import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ReportsViewer.css';

const ReportsViewer = ({ onClose, user }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reportData, setReportData] = useState({
    weeklyNutrition: [],
    monthlyNutrition: [],
    bmiHistory: [],
    mealHistory: [],
    topFoods: [],
    nutritionSummary: null
  });
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('week');

  useEffect(() => {
    fetchReportData();
  }, [dateRange]);

  const fetchReportData = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/meals/reports?range=${dateRange}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setReportData(response.data);
    } catch (error) {
      console.error('Error fetching report data:', error);
      setError('Error loading reports. Please try again.');
      // Set mock data for demonstration
      setReportData(getMockData());
    } finally {
      setLoading(false);
    }
  };

  const getMockData = () => {
    return {
      weeklyNutrition: [
        { day: 'Mon', calories: 1850, carbs: 45, proteins: 25, fats: 30 },
        { day: 'Tue', calories: 1920, carbs: 48, proteins: 28, fats: 24 },
        { day: 'Wed', calories: 1780, carbs: 42, proteins: 22, fats: 36 },
        { day: 'Thu', calories: 1950, carbs: 50, proteins: 30, fats: 20 },
        { day: 'Fri', calories: 1880, carbs: 46, proteins: 26, fats: 28 },
        { day: 'Sat', calories: 2100, carbs: 55, proteins: 32, fats: 13 },
        { day: 'Sun', calories: 1820, carbs: 44, proteins: 24, fats: 32 }
      ],
      monthlyNutrition: [
        { week: 'Week 1', avgCalories: 1900, avgCarbs: 47, avgProteins: 26, avgFats: 27 },
        { week: 'Week 2', avgCalories: 1850, avgCarbs: 45, avgProteins: 25, avgFats: 30 },
        { week: 'Week 3', avgCalories: 1950, avgCarbs: 50, avgProteins: 28, avgFats: 22 },
        { week: 'Week 4', avgCalories: 1880, avgCarbs: 46, avgProteins: 27, avgFats: 27 }
      ],
      bmiHistory: [
        { date: '2024-01-01', bmi: 24.2 },
        { date: '2024-01-08', bmi: 24.1 },
        { date: '2024-01-15', bmi: 23.9 },
        { date: '2024-01-22', bmi: 23.8 },
        { date: '2024-01-29', bmi: 23.6 }
      ],
      mealHistory: [
        { meal: 'Breakfast', count: 28, avgCalories: 450 },
        { meal: 'Lunch', count: 28, avgCalories: 650 },
        { meal: 'Dinner', count: 28, avgCalories: 750 },
        { meal: 'Snacks', count: 42, avgCalories: 200 }
      ],
      topFoods: [
        { name: 'Chicken Breast', frequency: 15, avgCalories: 165 },
        { name: 'Brown Rice', frequency: 12, avgCalories: 110 },
        { name: 'Broccoli', frequency: 18, avgCalories: 55 },
        { name: 'Salmon', frequency: 8, avgCalories: 208 },
        { name: 'Sweet Potato', frequency: 10, avgCalories: 103 }
      ],
      nutritionSummary: {
        totalMeals: 126,
        avgDailyCalories: 1880,
        avgDailyCarbs: 47,
        avgDailyProteins: 26,
        avgDailyFats: 27,
        goalAchievement: 85,
        streakDays: 7
      }
    };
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

  const currentBMI = calculateBMI();
  const bmiInfo = currentBMI ? getBMICategory(currentBMI) : null;

  if (loading) {
    return (
      <div className="reports-viewer-overlay">
        <div className="reports-viewer-modal">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading your nutrition reports...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="reports-viewer-overlay">
      <div className="reports-viewer-modal">
        {/* Header */}
        <div className="reports-viewer-header">
          <h2>📊 Nutrition Reports</h2>
          <button onClick={onClose} className="close-btn">×</button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {/* Date Range Selector */}
        <div className="date-range-selector">
          <label>Time Period:</label>
          <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
            <option value="week">Last Week</option>
            <option value="month">Last Month</option>
            <option value="quarter">Last 3 Months</option>
          </select>
        </div>

        {/* Navigation Tabs */}
        <div className="reports-tabs">
          <button 
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            📈 Overview
          </button>
          <button 
            className={`tab-btn ${activeTab === 'nutrition' ? 'active' : ''}`}
            onClick={() => setActiveTab('nutrition')}
          >
            🍎 Nutrition
          </button>
          <button 
            className={`tab-btn ${activeTab === 'meals' ? 'active' : ''}`}
            onClick={() => setActiveTab('meals')}
          >
            🍽️ Meals
          </button>
          <button 
            className={`tab-btn ${activeTab === 'progress' ? 'active' : ''}`}
            onClick={() => setActiveTab('progress')}
          >
            📊 Progress
          </button>
        </div>

        {/* Content */}
        <div className="reports-content">
          {activeTab === 'overview' && (
            <OverviewTab reportData={reportData} user={user} bmiInfo={bmiInfo} currentBMI={currentBMI} />
          )}
          {activeTab === 'nutrition' && (
            <NutritionTab reportData={reportData} />
          )}
          {activeTab === 'meals' && (
            <MealsTab reportData={reportData} />
          )}
          {activeTab === 'progress' && (
            <ProgressTab reportData={reportData} />
          )}
        </div>
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab = ({ reportData, user, bmiInfo, currentBMI }) => {
  return (
    <div className="overview-tab">
      <div className="overview-grid">
        {/* Summary Cards */}
        <div className="summary-cards">
          <div className="summary-card">
            <h3>Total Meals</h3>
            <div className="summary-value">{reportData.nutritionSummary?.totalMeals || 0}</div>
            <div className="summary-label">This period</div>
          </div>
          <div className="summary-card">
            <h3>Daily Average</h3>
            <div className="summary-value">{reportData.nutritionSummary?.avgDailyCalories || 0}</div>
            <div className="summary-label">calories</div>
          </div>
          <div className="summary-card">
            <h3>Goal Achievement</h3>
            <div className="summary-value">{reportData.nutritionSummary?.goalAchievement || 0}%</div>
            <div className="summary-label">of daily targets</div>
          </div>
          <div className="summary-card">
            <h3>Current Streak</h3>
            <div className="summary-value">{reportData.nutritionSummary?.streakDays || 0}</div>
            <div className="summary-label">days</div>
          </div>
        </div>

        {/* BMI Status */}
        <div className="bmi-status-card">
          <h3>Current BMI Status</h3>
          <div className="bmi-display">
            <div className="bmi-value" style={{ color: bmiInfo?.color }}>
              {currentBMI}
            </div>
            <div className="bmi-category" style={{ color: bmiInfo?.color }}>
              {bmiInfo?.category}
            </div>
          </div>
          <div className="bmi-details">
            <p><strong>Height:</strong> {user?.height} cm</p>
            <p><strong>Weight:</strong> {user?.weight} kg</p>
            <p><strong>Age:</strong> {user?.age} years</p>
          </div>
        </div>

        {/* Weekly Chart */}
        <div className="chart-card">
          <h3>Weekly Nutrition Trend</h3>
          <div className="chart-container">
            <div className="chart-bars">
              {reportData.weeklyNutrition.map((day, index) => (
                <div key={index} className="chart-bar-group">
                  <div className="chart-bar-label">{day.day}</div>
                  <div className="chart-bar">
                    <div 
                      className="chart-bar-fill" 
                      style={{ 
                        height: `${(day.calories / 2500) * 100}%`,
                        backgroundColor: '#4299e1'
                      }}
                    ></div>
                  </div>
                  <div className="chart-bar-value">{day.calories}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Foods */}
        <div className="top-foods-card">
          <h3>Most Consumed Foods</h3>
          <div className="top-foods-list">
            {reportData.topFoods.map((food, index) => (
              <div key={index} className="top-food-item">
                <div className="food-rank">#{index + 1}</div>
                <div className="food-info">
                  <div className="food-name">{food.name}</div>
                  <div className="food-stats">
                    {food.frequency} times • {food.avgCalories} cal avg
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Nutrition Tab Component
const NutritionTab = ({ reportData }) => {
  return (
    <div className="nutrition-tab">
      <div className="nutrition-grid">
        {/* Macro Distribution */}
        <div className="macro-chart-card">
          <h3>Macronutrient Distribution</h3>
          <div className="macro-chart">
            <div className="macro-slice carbs" style={{ 
              background: `conic-gradient(#48bb78 0deg ${reportData.nutritionSummary?.avgDailyCarbs * 3.6}deg, #e2e8f0 ${reportData.nutritionSummary?.avgDailyCarbs * 3.6}deg 360deg)` 
            }}>
              <div className="macro-center">
                <div className="macro-label">Carbs</div>
                <div className="macro-value">{reportData.nutritionSummary?.avgDailyCarbs || 0}g</div>
              </div>
            </div>
          </div>
          <div className="macro-legend">
            <div className="legend-item">
              <span className="legend-color carbs"></span>
              <span>Carbs: {reportData.nutritionSummary?.avgDailyCarbs || 0}g</span>
            </div>
            <div className="legend-item">
              <span className="legend-color proteins"></span>
              <span>Protein: {reportData.nutritionSummary?.avgDailyProteins || 0}g</span>
            </div>
            <div className="legend-item">
              <span className="legend-color fats"></span>
              <span>Fat: {reportData.nutritionSummary?.avgDailyFats || 0}g</span>
            </div>
          </div>
        </div>

        {/* Daily Averages */}
        <div className="daily-averages-card">
          <h3>Daily Averages</h3>
          <div className="averages-list">
            <div className="average-item">
              <span className="average-label">Calories</span>
              <span className="average-value">{reportData.nutritionSummary?.avgDailyCalories || 0} kcal</span>
            </div>
            <div className="average-item">
              <span className="average-label">Carbohydrates</span>
              <span className="average-value">{reportData.nutritionSummary?.avgDailyCarbs || 0}g</span>
            </div>
            <div className="average-item">
              <span className="average-label">Protein</span>
              <span className="average-value">{reportData.nutritionSummary?.avgDailyProteins || 0}g</span>
            </div>
            <div className="average-item">
              <span className="average-label">Fat</span>
              <span className="average-value">{reportData.nutritionSummary?.avgDailyFats || 0}g</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Meals Tab Component
const MealsTab = ({ reportData }) => {
  return (
    <div className="meals-tab">
      <div className="meals-grid">
        {/* Meal Distribution */}
        <div className="meal-distribution-card">
          <h3>Meal Distribution</h3>
          <div className="meal-chart">
            {reportData.mealHistory.map((meal, index) => (
              <div key={index} className="meal-bar-group">
                <div className="meal-bar-label">{meal.meal}</div>
                <div className="meal-bar">
                  <div 
                    className="meal-bar-fill" 
                    style={{ 
                      height: `${(meal.count / 50) * 100}%`,
                      backgroundColor: ['#4299e1', '#48bb78', '#ed8936', '#e53e3e'][index]
                    }}
                  ></div>
                </div>
                <div className="meal-bar-value">{meal.count}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Meal Details */}
        <div className="meal-details-card">
          <h3>Meal Details</h3>
          <div className="meal-details-list">
            {reportData.mealHistory.map((meal, index) => (
              <div key={index} className="meal-detail-item">
                <div className="meal-name">{meal.meal}</div>
                <div className="meal-stats">
                  <span>{meal.count} meals</span>
                  <span>•</span>
                  <span>{meal.avgCalories} cal avg</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Progress Tab Component
const ProgressTab = ({ reportData }) => {
  return (
    <div className="progress-tab">
      <div className="progress-grid">
        {/* BMI Progress */}
        <div className="bmi-progress-card">
          <h3>BMI Progress</h3>
          <div className="bmi-chart">
            {reportData.bmiHistory.map((entry, index) => (
              <div key={index} className="bmi-point">
                <div className="bmi-date">{new Date(entry.date).toLocaleDateString()}</div>
                <div className="bmi-value">{entry.bmi}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Trends */}
        <div className="monthly-trends-card">
          <h3>Monthly Trends</h3>
          <div className="trends-list">
            {reportData.monthlyNutrition.map((week, index) => (
              <div key={index} className="trend-item">
                <div className="trend-week">{week.week}</div>
                <div className="trend-stats">
                  <span>{week.avgCalories} cal avg</span>
                  <span>•</span>
                  <span>{week.avgCarbs}g carbs</span>
                  <span>•</span>
                  <span>{week.avgProteins}g protein</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsViewer; 