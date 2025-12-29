const router = require("express").Router();
const { subscribe } = require("../controllers/membershipController");
const { verifyToken } = require("../middleware/auth");

router.post("/subscribe", verifyToken, subscribe);

module.exports = router;
