const Car = require("../models/carmodel");

const createCar = async (req, res) => {
  try {
    const carData = req.body;
    if (req.file) {
      carData.image = req.file.path;
    }

    const car = await Car.create(carData);
    res.status(201).json({
      message: "Car created successfully",
      car
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getAllCars = async (req, res) => {
  try {
    const cars = await Car.find().sort({ createdAt: -1 });
    res.json({
      message: "Cars retrieved successfully",
      cars,
      count: cars.length
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getCarById = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ message: "Car not found" });
    }
    res.json({
      message: "Car retrieved successfully",
      car
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const updateCar = async (req, res) => {
  try {
    const updates = req.body;
    if (req.file) {
      updates.image = req.file.path;
    }

    const car = await Car.findByIdAndUpdate(req.params.id, updates, { 
      new: true,
      runValidators: true 
    });

    if (!car) {
      return res.status(404).json({ message: "Car not found" });
    }

    res.json({
      message: "Car updated successfully",
      car
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const deleteCar = async (req, res) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);
    if (!car) {
      return res.status(404).json({ message: "Car not found" });
    }
    res.json({
      message: "Car deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const searchCars = async (req, res) => {
  try {
    const { query } = req.query;
    const cars = await Car.find({
      $or: [
        { make: { $regex: query, $options: "i" } },
        { model: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } }
      ]
    });

    res.json({
      message: "Search results",
      cars,
      count: cars.length
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  createCar,
  getAllCars,
  getCarById,
  updateCar,
  deleteCar,
  searchCars
};
