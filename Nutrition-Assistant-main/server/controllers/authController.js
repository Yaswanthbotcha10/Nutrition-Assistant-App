const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.registerUser = async (req, res) => {
  try {
    console.log('Incoming registration data:', req.body);
    const { 
      username, 
      email, 
      password, 
      age, 
      weight, 
      height, 
      gender, 
      activityLevel,
      dietaryPreferences,
      allergies,
      healthGoals
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    });
    
    if (existingUser) {
      return res.status(400).json({ 
        message: existingUser.email === email 
          ? 'Email already registered' 
          : 'Username already taken' 
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create new user
    const user = new User({ 
      username, 
      email, 
      password: hashedPassword, 
      age, 
      weight, 
      height, 
      gender, 
      activityLevel,
      dietaryPreferences: dietaryPreferences || [],
      allergies: allergies || [],
      healthGoals: healthGoals || []
    });
    
    await user.save();

    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error('Registration error:', err);
    if (err.name === 'ValidationError') {
      res.status(400).json({ message: 'Validation error', details: err.errors });
    } else if (err.code === 11000) {
      res.status(400).json({ message: 'Duplicate key error', details: err.keyValue });
    } else {
      res.status(500).json({ message: err.message, stack: err.stack });
    }
  }
};

exports.loginUser = async (req, res) => {
  const { email, password } = req.body;
  console.log(`[LOGIN ATTEMPT] Email: ${email}`);

  if (!email || !password) {
    console.log('[LOGIN FAILED] Email or password not provided.');
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    // 1. Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`[LOGIN FAILED] No user found with email: ${email}`);
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    console.log(`[LOGIN] User found: ${user.username} (ID: ${user._id})`);

    // 2. Compare passwords
    console.log('[LOGIN] Comparing submitted password with stored hash...');
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log(`[LOGIN FAILED] Password does not match for user: ${user.username}`);
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    console.log('[LOGIN] Password comparison successful.');

    // 3. Create JWT
    console.log('[LOGIN] Creating JWT...');
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );
    console.log('[LOGIN] JWT created successfully.');

    // 4. Send Response
    const userResponse = user.toObject();
    delete userResponse.password; // Ensure password is not sent to client

    console.log(`[LOGIN SUCCESS] User ${user.username} logged in successfully.`);
    res.status(200).json({
      message: 'Login successful',
      token,
      user: userResponse,
    });
  } catch (err) {
    console.error('----------------------------------------');
    console.error('[LOGIN ERROR] An unexpected error occurred:');
    console.error('Error Message:', err.message);
    console.error('Error Stack:', err.stack);
    console.error('----------------------------------------');
    res.status(500).json({ 
        message: 'An internal server error occurred. Please try again later.',
        error: err.message // For debugging, consider removing in production
    });
  }
};

exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error('Get current user error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { 
      username, 
      age, 
      weight, 
      height, 
      gender, 
      activityLevel,
      dietaryPreferences,
      allergies,
      healthGoals
    } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update fields
    if (username) user.username = username;
    if (age) user.age = age;
    if (weight) user.weight = weight;
    if (height) user.height = height;
    if (gender) user.gender = gender;
    if (activityLevel) user.activityLevel = activityLevel;
    if (dietaryPreferences) user.dietaryPreferences = dietaryPreferences;
    if (allergies) user.allergies = allergies;
    if (healthGoals) user.healthGoals = healthGoals;

    await user.save();

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({ 
      message: 'User updated successfully',
      user: userResponse 
    });
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ message: err.message });
  }
};
