const router = require("express").Router();
const {
  createBook,
  getBooks,
  getBook,
  updateBook,
  deleteBook,
} = require("../controllers/bookController");
const { verifyToken, verifyAdmin } = require("../middleware/auth");

// Public
router.get("/", getBooks);
router.get("/:id", getBook);

// Admin only
router.post("/", verifyToken, verifyAdmin, createBook);
router.put("/:id", verifyToken, verifyAdmin, updateBook);
router.delete("/:id", verifyToken, verifyAdmin, deleteBook);

module.exports = router;
