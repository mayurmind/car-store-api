const Car = require("../models/carmodel");

const getAIRecommendations = async (req, res) => {
  try {
    const { budget, preferences } = req.body;
    
    let query = { isAvailable: true };
    
    if (budget) {
      query.price = { $lte: Number(budget) };
    }
    
    if (preferences) {
      if (preferences.fuelType) query.fuelType = preferences.fuelType;
      if (preferences.transmission) query.transmission = preferences.transmission;
      if (preferences.minYear) query.year = { $gte: Number(preferences.minYear) };
    }

    const cars = await Car.find(query).sort({ price: 1 }).limit(10);

    const recommendations = {
      bestValue: cars.slice(0, 3),
      luxury: cars.filter(car => car.price > 30000).slice(0, 3),
      fuelEfficient: cars.filter(car => car.fuelType === "Electric" || car.fuelType === "Hybrid").slice(0, 3),
      allMatches: cars
    };

    res.json({
      message: "AI recommendations generated",
      recommendations,
      summary: `Found ${cars.length} cars matching your criteria.`
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const advancedAISearch = async (req, res) => {
  try {
    const { query } = req.body;
    
    const cars = await Car.find({
      $or: [
        { make: { $regex: query, $options: "i" } },
        { model: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } }
      ],
      isAvailable: true
    }).limit(10);

    res.json({
      message: "AI search completed",
      query,
      results: cars,
      count: cars.length
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  getAIRecommendations,
  advancedAISearch
};
