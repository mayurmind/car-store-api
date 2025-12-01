const express = require("express");
const router = express.Router();
const { 
  createCar, 
  getAllCars, 
  getCarById, 
  updateCar, 
  deleteCar, 
  searchCars 
} = require("../controllers/Car.controller");
const { authMiddleware, adminMiddleware } = require("../middleware/auth.middleware");
const { upload, handleMulterError } = require("../multer/upload.middleware");

// Public routes
router.get("/", getAllCars);
router.get("/search", searchCars);
router.get("/:id", getCarById);

// Protected admin routes
router.post("/", authMiddleware, adminMiddleware, upload.single("image"), handleMulterError, createCar);
router.put("/:id", authMiddleware, adminMiddleware, upload.single("image"), handleMulterError, updateCar);
router.delete("/:id", authMiddleware, adminMiddleware, deleteCar);

module.exports = router;
