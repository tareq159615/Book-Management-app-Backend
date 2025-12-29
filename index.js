const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { connectDB } = require("./config/db");
const { seedAdmin } = require("./utils/seedAdmin");

const authRoutes = require("./routes/authRoutes");
const bookRoutes = require("./routes/bookRoutes");
const orderRoutes = require("./routes/orderRoutes");
const membershipRoutes = require("./routes/membershipRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 8000;

async function boot() {
  try {
    if (!process.env.MONGODB_URI) {
      console.error("❌ MONGODB_URI missing in server/.env");
      process.exit(1);
    }
    if (!process.env.JWT_SECRET) {
      console.error("❌ JWT_SECRET missing in server/.env");
      process.exit(1);
    }

    const db = await connectDB(process.env.MONGODB_URI);
    await seedAdmin(db);

    app.get("/", (req, res) => res.send("✅ Book Club API Running"));

    // Routes
    app.use("/auth", authRoutes);
    app.use("/books", bookRoutes);
    app.use("/orders", orderRoutes);
    app.use("/membership", membershipRoutes);
    app.use("/admin", adminRoutes);

    // 404
    app.use((req, res) => {
      res.status(404).json({ message: "Route not found" });
    });

    app.listen(port, () => {
      console.log(`✅ Server running on port ${port}`);
    });
  } catch (err) {
    console.error("❌ Server boot error:", err);
  }
}

boot();
