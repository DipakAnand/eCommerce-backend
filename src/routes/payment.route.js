const express = require("express");

const { makePayment } = require("../controllers/payment.controller");

const { authenticate } = require("../middleware/auth.middleware");

const { authorize } = require("../middleware/authorize.middleware");

const router = express.Router();

router.use(authenticate);
router.use(authorize("CUSTOMER"));

router.post("/", makePayment);

module.exports = router;
