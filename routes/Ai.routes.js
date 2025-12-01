const express = require("express");
const router = express.Router();
const { 
  getAIRecommendations, 
  advancedAISearch 
} = require("../controllers/Ai.controller");
const { authMiddleware } = require("../middleware/auth.middleware");

router.post("/recommendations", authMiddleware, getAIRecommendations);
router.post("/search", authMiddleware, advancedAISearch);

module.exports = router;
