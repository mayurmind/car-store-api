const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
  }
};
connectDB();

// ========== TEMPORARY TEST ROUTES ==========

// Create admin user (temporary route)
app.post("/api/create-admin-test", async (req, res) => {
  try {
    const User = require("./models/usermodel");
    
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
      return res.status(400).json({ 
        success: false,
        error: "All fields required" 
      });
    }
    
    // Check if user exists
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).json({ 
        success: false,
        error: "User already exists" 
      });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create admin user
    const adminUser = await User.create({
      username,
      email,
      password: hashedPassword,
      role: "admin"
    });
    
    res.json({
      success: true,
      message: "Admin user created successfully",
      user: {
        id: adminUser._id,
        username: adminUser.username,
        email: adminUser.email,
        role: adminUser.role
      }
    });
  } catch (error) {
    console.error("Error creating admin:", error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// Add sample cars (temporary route)
app.post("/api/test/add-sample-cars", async (req, res) => {
  try {
    const Car = require("./models/carmodel");
    
    const sampleCars = [
      {
        make: "Toyota",
        model: "Camry",
        year: 2022,
        price: 25000,
        image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341",
        description: "Reliable sedan with excellent fuel economy",
        mileage: 15000,
        fuelType: "Petrol",
        transmission: "Automatic",
        color: "Silver",
        isAvailable: true
      },
      {
        make: "Honda",
        model: "Civic",
        year: 2023,
        price: 22000,
        image: "https://images.unsplash.com/photo-1550355291-bbee04a92027",
        description: "Compact car with great handling",
        mileage: 5000,
        fuelType: "Petrol",
        transmission: "Automatic",
        color: "Blue",
        isAvailable: true
      }
    ];

    const createdCars = await Car.insertMany(sampleCars);
    
    res.json({
      success: true,
      message: `${createdCars.length} sample cars added`,
      cars: createdCars
    });
  } catch (error) {
    console.error("Error adding sample cars:", error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// ========== IMPORT ROUTES ==========

// Import routes
const authRoutes = require("./routes/auth.routes");
const carRoutes = require("./routes/Car.routes");
const orderRoutes = require("./routes/order.routes");
const aiRoutes = require("./routes/Ai.routes");

// Use routes
app.use("/api/auth", authRoutes);
app.use("/api/cars", carRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/ai", aiRoutes);

// ========== ROOT ENDPOINT ==========

// Root endpoint
app.get("/", (req, res) => {
  res.json({ 
    message: "Car Store API",
    version: "1.0.0",
    status: "running",
    testEndpoints: {
      createAdmin: "POST /api/create-admin-test",
      addSampleCars: "POST /api/test/add-sample-cars",
      allUsers: "GET /api/test/all-users"
    },
    endpoints: {
      auth: {
        register: "POST /api/auth/register",
        login: "POST /api/auth/login",
        profile: "GET /api/auth/me"
      },
      cars: {
        all: "GET /api/cars",
        single: "GET /api/cars/:id",
        create: "POST /api/cars",
        search: "GET /api/cars/search?query=..."
      },
      orders: {
        create: "POST /api/orders",
        myOrders: "GET /api/orders/my-orders",
        single: "GET /api/orders/:id"
      },
      ai: {
        recommendations: "POST /api/ai/recommendations",
        search: "POST /api/ai/search"
      }
    }
  });
});

// Add route to see all users
app.get("/api/test/all-users", async (req, res) => {
  try {
    const User = require("./models/usermodel");
    const users = await User.find().select("-password");
    res.json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// ========== ERROR HANDLERS ==========

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false,
    message: "Endpoint not found" 
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false,
    message: "Something went wrong!",
    error: process.env.NODE_ENV === "development" ? err.message : undefined
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
