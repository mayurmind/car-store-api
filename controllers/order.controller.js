const Order = require("../models/order.model");
const Car = require("../models/carmodel");

const createOrder = async (req, res) => {
  try {
    const { cars, shippingAddress, paymentMethod } = req.body;
    const userId = req.user.id;

    let total = 0;
    const carDetails = [];

    for (const item of cars) {
      const car = await Car.findById(item.carId);
      if (!car) {
        return res.status(404).json({ message: `Car ${item.carId} not found` });
      }
      if (!car.isAvailable) {
        return res.status(400).json({ message: `Car ${car.make} ${car.model} not available` });
      }

      const quantity = item.quantity || 1;
      const itemTotal = car.price * quantity;
      
      carDetails.push({
        car: car._id,
        quantity,
        priceAtPurchase: car.price
      });

      total += itemTotal;
    }

    const order = await Order.create({
      user: userId,
      cars: carDetails,
      total,
      shippingAddress,
      paymentMethod
    });

    // Mark cars as unavailable
    for (const item of carDetails) {
      await Car.findByIdAndUpdate(item.car, { isAvailable: false });
    }

    res.status(201).json({
      message: "Order created successfully",
      order
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate("cars.car", "make model year image")
      .sort({ orderDate: -1 });

    res.json({
      message: "Orders retrieved successfully",
      orders,
      count: orders.length
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "username email")
      .populate("cars.car", "make model year image price");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.user._id.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json({
      message: "Order retrieved successfully",
      order
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrderById
};
