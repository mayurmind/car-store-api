const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  cars: [{
    car: { type: mongoose.Schema.Types.ObjectId, ref: "Car", required: true },
    quantity: { type: Number, default: 1 },
    priceAtPurchase: { type: Number, required: true }
  }],
  total: { type: Number, required: true },
  status: { type: String, enum: ["Pending", "Processing", "Delivered", "Cancelled"], default: "Pending" },
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  paymentMethod: { type: String, default: "Credit Card" },
  paymentStatus: { type: String, enum: ["Pending", "Paid", "Failed"], default: "Pending" },
  orderDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Order", orderSchema);
