import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
const Register = () => {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    age: '',
    weight: '',
    height: '',
    gender: '',
    activityLevel: '',
    dietaryPreferences: [],
    allergies: [],
    healthGoals: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type } = e.target;

    if (type === 'checkbox') {
      const checked = e.target.checked;
      setForm(prev => ({
        ...prev,
        [name]: checked
          ? [...prev[name], value]
          : prev[name].filter(item => item !== value)
      }));
    } else {
      setForm({ ...form, [name]: value });
    }
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Send username instead of name ✅
      const registrationData = {
        username: form.username,
        email: form.email,
        password: form.password,
        age: parseInt(form.age),
        weight: parseFloat(form.weight),
        height: parseFloat(form.height),
        gender: form.gender,
        activityLevel: form.activityLevel,
        dietaryPreferences: form.dietaryPreferences,
        allergies: form.allergies,
        healthGoals: form.healthGoals
      };

      await axios.post(
        'http://localhost:5000/api/auth/register',
        registrationData,
        {
          headers: { 'Content-Type': 'application/json' }
        }
      );

      alert('✅ Registration successful! Please sign in.');
      navigate('/login');
    } catch (err) {
      console.error('Registration error:', err.response?.data || err.message);
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="form-container">
        <div>
          <h1>🌿 Join Nutrition Assistant</h1>
          <p>Create your account to start your health journey</p>
        </div>

        {error && (
          <div className="error-message ">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Choose a username"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Create a strong password"
              required
              disabled={loading}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="age">Age</label>
              <input
                type="number"
                id="age"
                name="age"
                value={form.age}
                onChange={handleChange}
                placeholder="Age"
                min="1"
                max="120"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="gender">Gender</label>
              <select
                id="gender"
                name="gender"
                value={form.gender}
                onChange={handleChange}
                required
                disabled={loading}
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="weight">Weight (kg)</label>
              <input
                type="number"
                id="weight"
                name="weight"
                value={form.weight}
                onChange={handleChange}
                placeholder="Weight in kg"
                step="0.1"
                min="20"
                max="300"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="height">Height (cm)</label>
              <input
                type="number"
                id="height"
                name="height"
                value={form.height}
                onChange={handleChange}
                placeholder="Height in cm"
                min="100"
                max="250"
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="activityLevel">Activity Level</label>
            <select
              id="activityLevel"
              name="activityLevel"
              value={form.activityLevel}
              onChange={handleChange}
              required
              disabled={loading}
            >
              <option value="">Select activity level</option>
              <option value="sedentary">Sedentary (little or no exercise)</option>
              <option value="lightly_active">Lightly Active (light exercise 1-3 days/week)</option>
              <option value="moderately_active">Moderately Active (moderate exercise 3-5 days/week)</option>
              <option value="very_active">Very Active (hard exercise 6-7 days/week)</option>
              <option value="extremely_active">Extremely Active (very hard exercise, physical job)</option>
            </select>
          </div>

          <div className="form-group">
            <label>Health Goals (Optional)</label>
            <div className="checkbox-group">
              {['weight_loss', 'muscle_gain', 'maintenance', 'improve_health'].map(goal => (
                <label key={goal} className="checkbox-label">
                  <input
                    type="checkbox"
                    name="healthGoals"
                    value={goal}
                    checked={form.healthGoals.includes(goal)}
                    onChange={handleChange}
                    disabled={loading}
                  />
                  <span>{goal.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Dietary Preferences (Optional)</label>
            <div className="checkbox-group">
              {['vegetarian', 'vegan', 'gluten_free', 'dairy_free'].map(pref => (
                <label key={pref} className="checkbox-label">
                  <input
                    type="checkbox"
                    name="dietaryPreferences"
                    value={pref}
                    checked={form.dietaryPreferences.includes(pref)}
                    onChange={handleChange}
                    disabled={loading}
                  />
                  <span>{pref.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="btn"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="link-container">
          <p>
            Already have an account?{' '}
            <Link to="/login">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
