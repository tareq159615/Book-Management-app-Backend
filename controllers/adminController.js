const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

// orders
async function getAllOrders(req, res) {
  try {
    const db = getDB();
    const orders = db.collection("orders");

    const list = await orders.find({}).sort({ createdAt: -1 }).toArray();
    return res.json(list);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

async function setDelivered(req, res) {
  try {
    const db = getDB();
    const orders = db.collection("orders");

    const { delivered } = req.body;
    const result = await orders.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { delivered: !!delivered } }
    );

    return res.json(result);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// users
async function getUsers(req, res) {
  try {
    const db = getDB();
    const users = db.collection("users");

    const list = await users
      .find({}, { projection: { passwordHash: 0 } })
      .sort({ createdAt: -1 })
      .toArray();

    return res.json({ users: list, totalMembers: list.length });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

async function setUserRole(req, res) {
  try {
    const db = getDB();
    const users = db.collection("users");

    const { role } = req.body;
    if (!["admin", "member"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const result = await users.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { role } }
    );

    return res.json(result);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// settings youtube
async function getSettings(req, res) {
  try {
    const db = getDB();
    const settings = db.collection("settings");

    const doc = await settings.findOne({ key: "global" });
    return res.json({ youtubeUrl: doc?.youtubeUrl || "" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

async function setYoutube(req, res) {
  try {
    const db = getDB();
    const settings = db.collection("settings");

    const { youtubeUrl = "" } = req.body;

    await settings.updateOne(
      { key: "global" },
      { $set: { key: "global", youtubeUrl } },
      { upsert: true }
    );

    return res.json({ message: "Saved", youtubeUrl });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// stats
async function getStats(req, res) {
  try {
    const db = getDB();
    const orders = db.collection("orders");
    const users = db.collection("users");

    const allOrders = await orders.find({}).toArray();
    const totalOrders = allOrders.length;

    let totalSales = 0;
    let totalBooksSold = 0;
    let deliveredCount = 0;

    for (const o of allOrders) {
      if (o?.delivered) deliveredCount += 1;
      for (const it of o?.items || []) {
        totalSales += Number(it?.price || 0) * Number(it?.qty || 1);
        totalBooksSold += Number(it?.qty || 1);
      }
    }

    const pendingCount = totalOrders - deliveredCount;
    const totalMembers = await users.countDocuments({});
    const activeMemberships = await users.countDocuments({ "membership.status": "active" });

    return res.json({
      totalSales,
      totalOrders,
      totalBooksSold,
      deliveredCount,
      pendingCount,
      totalMembers,
      activeMemberships,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

module.exports = {
  getAllOrders,
  setDelivered,
  getUsers,
  setUserRole,
  getSettings,
  setYoutube,
  getStats,
};
