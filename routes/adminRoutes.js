const router = require("express").Router();
const { verifyToken, verifyAdmin } = require("../middleware/auth");
const {
  getAllOrders,
  setDelivered,
  getUsers,
  setUserRole,
  getSettings,
  setYoutube,
  getStats,
} = require("../controllers/adminController");

// all admin routes are protected
router.use(verifyToken, verifyAdmin);

// orders
router.get("/orders", getAllOrders);
router.patch("/orders/:id/delivered", setDelivered);

// users
router.get("/users", getUsers);
router.patch("/users/:id/role", setUserRole);

// settings
router.get("/settings", getSettings);
router.put("/settings/youtube", setYoutube);

// stats
router.get("/stats", getStats);

module.exports = router;
