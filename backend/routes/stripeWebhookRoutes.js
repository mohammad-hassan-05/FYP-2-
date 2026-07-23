const express = require("express");
const stripeWebhookController = require("../controllers/stripe/stripeWebhookController");

const router = express.Router();

router.post("/", stripeWebhookController.handleWebhook);

module.exports = router;
