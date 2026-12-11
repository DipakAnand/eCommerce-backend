const express = require("express");

const {
  register,
  login,
  refresh,
  logout,
  getProfile,
} = require("../controllers/auth.controller");

const { authenticate } = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", authenticate, getProfile);

module.exports = router;
