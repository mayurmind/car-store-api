const express = require("express");
const router = express.Router();
const { 
  createOrder, 
  getUserOrders, 
  getOrderById 
} = require("../controllers/order.controller");
const { authMiddleware } = require("../middleware/auth.middleware");

router.post("/", authMiddleware, createOrder);
router.get("/my-orders", authMiddleware, getUserOrders);
router.get("/:id", authMiddleware, getOrderById);

module.exports = router;
