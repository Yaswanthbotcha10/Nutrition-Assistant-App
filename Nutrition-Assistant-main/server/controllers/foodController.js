const Food = require('../models/Food');

// Create a new food item
exports.createFood = async (req, res) => {
  try {
    // Debug log to see what frontend is sending
    console.log("Incoming food data:", req.body);

    // Create and save new food
    const food = new Food({ ...req.body });
    await food.save();

    res.status(201).json(food);
  } catch (err) {
    console.error("Error creating food:", err.message);
    res.status(400).json({ message: err.message });
  }
};

// Get all food items
exports.getFoods = async (req, res) => {
  try {
    const foods = await Food.find();
    res.status(200).json(foods);
  } catch (err) {
    console.error("Error fetching foods:", err.message);
    res.status(500).json({ message: err.message });
  }
};

// Get a single food item by ID
exports.getFoodById = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) return res.status(404).json({ message: 'Food not found' });
    res.status(200).json(food);
  } catch (err) {
    console.error("Error fetching food by ID:", err.message);
    res.status(500).json({ message: err.message });
  }
};

// Update a food item by ID
exports.updateFood = async (req, res) => {
  try {
    // Accept all fields for update
    console.log("Updating food with data:", req.body);

    const food = await Food.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    );

    if (!food) return res.status(404).json({ message: 'Food not found' });
    res.status(200).json(food);
  } catch (err) {
    console.error("Error updating food:", err.message);
    res.status(400).json({ message: err.message });
  }
};

// Delete a food item by ID
exports.deleteFood = async (req, res) => {
  try {
    const food = await Food.findByIdAndDelete(req.params.id);
    if (!food) return res.status(404).json({ message: 'Food not found' });
    res.status(200).json({ message: 'Food deleted' });
  } catch (err) {
    console.error("Error deleting food:", err.message);
    res.status(500).json({ message: err.message });
  }
};
