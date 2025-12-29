const router = require("express").Router();
const { createOrder, myOrders } = require("../controllers/orderController");
const { verifyToken } = require("../middleware/auth");

router.post("/", verifyToken, createOrder);
router.get("/my", verifyToken, myOrders);

module.exports = router;
