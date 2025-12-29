const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

async function register(req, res) {
  try {
    const db = getDB();
    const users = db.collection("users");

    const { name, email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const exists = await users.findOne({ email });
    if (exists) return res.status(409).json({ message: "Email already exists" });

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = {
      name: name || "Member",
      email,
      passwordHash,
      role: "member",
      membership: { plan: "free", status: "inactive", expiresAt: null },
      createdAt: new Date(),
    };

    const result = await users.insertOne(newUser);

    const token = jwt.sign(
      { id: result.insertedId.toString(), email, role: "member" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(201).json({
      token,
      user: {
        id: result.insertedId.toString(),
        name: newUser.name,
        email,
        role: "member",
        membership: newUser.membership,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

async function login(req, res) {
  try {
    const db = getDB();
    const users = db.collection("users");

    const { email, password } = req.body;

    const user = await users.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = signToken(user);

    return res.json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        membership: user.membership || { plan: "free", status: "inactive", expiresAt: null },
      },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

async function me(req, res) {
  try {
    const db = getDB();
    const users = db.collection("users");

    const u = await users.findOne(
      { _id: new ObjectId(req.user.id) },
      { projection: { passwordHash: 0 } }
    );

    if (!u) return res.status(404).json({ message: "User not found" });

    return res.json({ user: { ...u, id: u._id.toString() } });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

module.exports = { register, login, me };
