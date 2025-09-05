const Food = require('../models/Food');
const connectDB = require('../config/db');

const sampleFoods = [
  // Fruits
  {
    name: 'Apple',
    category: 'fruits',
    calories: 52,
    carbohydrates: 14,
    proteins: 0.3,
    fats: 0.2,
    fiber: 2.4,
    sugar: 10.4,
    vitaminC: 4.6,
    isCommon: true,
    dietaryTags: ['vegetarian', 'vegan', 'gluten-free'],
    description: 'A crisp, sweet fruit rich in fiber and antioxidants'
  },
  {
    name: 'Banana',
    category: 'fruits',
    calories: 89,
    carbohydrates: 23,
    proteins: 1.1,
    fats: 0.3,
    fiber: 2.6,
    sugar: 12.2,
    potassium: 358,
    vitaminC: 8.7,
    isCommon: true,
    dietaryTags: ['vegetarian', 'vegan', 'gluten-free'],
    description: 'A potassium-rich fruit perfect for energy and muscle function'
  },
  {
    name: 'Orange',
    category: 'fruits',
    calories: 47,
    carbohydrates: 12,
    proteins: 0.9,
    fats: 0.1,
    fiber: 2.4,
    sugar: 9.4,
    vitaminC: 53.2,
    isCommon: true,
    dietaryTags: ['vegetarian', 'vegan', 'gluten-free'],
    description: 'Excellent source of vitamin C and immune support'
  },

  // Vegetables
  {
    name: 'Broccoli',
    category: 'vegetables',
    calories: 34,
    carbohydrates: 7,
    proteins: 2.8,
    fats: 0.4,
    fiber: 2.6,
    vitaminC: 89.2,
    vitaminK: 101.6,
    calcium: 47,
    isCommon: true,
    dietaryTags: ['vegetarian', 'vegan', 'gluten-free'],
    description: 'Nutrient-dense cruciferous vegetable with cancer-fighting properties'
  },
  {
    name: 'Spinach',
    category: 'vegetables',
    calories: 23,
    carbohydrates: 3.6,
    proteins: 2.9,
    fats: 0.4,
    fiber: 2.2,
    vitaminA: 469,
    vitaminC: 28.1,
    vitaminK: 483,
    iron: 2.7,
    calcium: 99,
    isCommon: true,
    dietaryTags: ['vegetarian', 'vegan', 'gluten-free'],
    description: 'Leafy green packed with iron, calcium, and vitamins'
  },
  {
    name: 'Carrot',
    category: 'vegetables',
    calories: 41,
    carbohydrates: 10,
    proteins: 0.9,
    fats: 0.2,
    fiber: 2.8,
    vitaminA: 835,
    vitaminC: 5.9,
    isCommon: true,
    dietaryTags: ['vegetarian', 'vegan', 'gluten-free'],
    description: 'Rich in beta-carotene for eye health and vision'
  },

  // Proteins
  {
    name: 'Chicken Breast',
    category: 'proteins',
    calories: 165,
    carbohydrates: 0,
    proteins: 31,
    fats: 3.6,
    sodium: 74,
    cholesterol: 85,
    isCommon: true,
    allergens: [],
    description: 'Lean protein source perfect for muscle building'
  },
  {
    name: 'Salmon',
    category: 'proteins',
    calories: 208,
    carbohydrates: 0,
    proteins: 25,
    fats: 12,
    sodium: 59,
    cholesterol: 63,
    vitaminD: 11.1,
    isCommon: true,
    allergens: ['fish'],
    description: 'Rich in omega-3 fatty acids for heart and brain health'
  },
  {
    name: 'Eggs',
    category: 'proteins',
    calories: 155,
    carbohydrates: 1.1,
    proteins: 13,
    fats: 11,
    sodium: 124,
    cholesterol: 373,
    vitaminD: 1.1,
    isCommon: true,
    allergens: ['eggs'],
    description: 'Complete protein source with essential amino acids'
  },

  // Grains
  {
    name: 'Brown Rice',
    category: 'grains',
    calories: 111,
    carbohydrates: 23,
    proteins: 2.6,
    fats: 0.9,
    fiber: 1.8,
    magnesium: 43,
    phosphorus: 77,
    isCommon: true,
    dietaryTags: ['vegetarian', 'vegan', 'gluten-free'],
    description: 'Whole grain rice with more fiber and nutrients than white rice'
  },
  {
    name: 'Oatmeal',
    category: 'grains',
    calories: 68,
    carbohydrates: 12,
    proteins: 2.4,
    fats: 1.4,
    fiber: 1.7,
    iron: 0.6,
    magnesium: 27,
    isCommon: true,
    dietaryTags: ['vegetarian', 'vegan'],
    description: 'Heart-healthy whole grain rich in soluble fiber'
  },
  {
    name: 'Quinoa',
    category: 'grains',
    calories: 120,
    carbohydrates: 22,
    proteins: 4.4,
    fats: 1.9,
    fiber: 2.8,
    iron: 1.5,
    magnesium: 64,
    isCommon: true,
    dietaryTags: ['vegetarian', 'vegan', 'gluten-free'],
    description: 'Complete protein grain with all essential amino acids'
  },

  // Dairy
  {
    name: 'Greek Yogurt',
    category: 'dairy',
    calories: 59,
    carbohydrates: 3.6,
    proteins: 10,
    fats: 0.4,
    calcium: 110,
    sodium: 36,
    isCommon: true,
    allergens: ['dairy'],
    description: 'High-protein yogurt with probiotics for gut health'
  },
  {
    name: 'Milk',
    category: 'dairy',
    calories: 42,
    carbohydrates: 5,
    proteins: 3.4,
    fats: 1,
    calcium: 113,
    vitaminD: 1.2,
    isCommon: true,
    allergens: ['dairy'],
    description: 'Rich in calcium and vitamin D for bone health'
  },
  {
    name: 'Cheese',
    category: 'dairy',
    calories: 113,
    carbohydrates: 0.4,
    proteins: 7,
    fats: 9,
    calcium: 202,
    sodium: 174,
    isCommon: true,
    allergens: ['dairy'],
    description: 'Good source of protein and calcium'
  },

  // Fats
  {
    name: 'Avocado',
    category: 'fats',
    calories: 160,
    carbohydrates: 9,
    proteins: 2,
    fats: 15,
    fiber: 6.7,
    potassium: 485,
    vitaminE: 2.1,
    isCommon: true,
    dietaryTags: ['vegetarian', 'vegan', 'gluten-free'],
    description: 'Healthy monounsaturated fats with fiber and potassium'
  },
  {
    name: 'Almonds',
    category: 'fats',
    calories: 579,
    carbohydrates: 22,
    proteins: 21,
    fats: 50,
    fiber: 12.5,
    vitaminE: 25.6,
    magnesium: 270,
    isCommon: true,
    allergens: ['nuts'],
    dietaryTags: ['vegetarian', 'vegan', 'gluten-free'],
    description: 'Nutrient-dense nuts rich in healthy fats and vitamin E'
  },
  {
    name: 'Olive Oil',
    category: 'fats',
    calories: 884,
    carbohydrates: 0,
    proteins: 0,
    fats: 100,
    vitaminE: 14.3,
    isCommon: true,
    dietaryTags: ['vegetarian', 'vegan', 'gluten-free'],
    description: 'Heart-healthy monounsaturated fats for cooking'
  },

  // Beverages
  {
    name: 'Water',
    category: 'beverages',
    calories: 0,
    carbohydrates: 0,
    proteins: 0,
    fats: 0,
    isCommon: true,
    dietaryTags: ['vegetarian', 'vegan', 'gluten-free'],
    description: 'Essential for hydration and bodily functions'
  },
  {
    name: 'Green Tea',
    category: 'beverages',
    calories: 1,
    carbohydrates: 0.2,
    proteins: 0,
    fats: 0,
    isCommon: true,
    dietaryTags: ['vegetarian', 'vegan', 'gluten-free'],
    description: 'Antioxidant-rich tea with metabolism benefits'
  },

  // Snacks
  {
    name: 'Popcorn',
    category: 'snacks',
    calories: 31,
    carbohydrates: 6,
    proteins: 1,
    fats: 0.4,
    fiber: 1.2,
    isCommon: true,
    dietaryTags: ['vegetarian', 'vegan', 'gluten-free'],
    description: 'Whole grain snack low in calories and high in fiber'
  },
  {
    name: 'Dark Chocolate',
    category: 'snacks',
    calories: 546,
    carbohydrates: 61,
    proteins: 4.9,
    fats: 31,
    fiber: 7,
    iron: 8,
    magnesium: 146,
    isCommon: true,
    dietaryTags: ['vegetarian', 'vegan'],
    description: 'Antioxidant-rich chocolate with heart health benefits'
  }
];

const seedDatabase = async () => {
  try {
    await connectDB();
    
    // Clear existing food data
    await Food.deleteMany({});
    console.log('✅ Cleared existing food data');
    
    // Insert sample foods
    await Food.insertMany(sampleFoods);
    console.log(`✅ Inserted ${sampleFoods.length} food items`);
    
    console.log('✅ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed function if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, sampleFoods }; 