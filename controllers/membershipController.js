const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

async function subscribe(req, res) {
  try {
    const db = getDB();
    const users = db.collection("users");

    const { plan } = req.body;
    const planMap = { basic: 30, pro: 90, elite: 365 };
    const days = planMap[plan] || 30;
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    await users.updateOne(
      { _id: new ObjectId(req.user.id) },
      {
        $set: {
          "membership.plan": plan,
          "membership.status": "active",
          "membership.expiresAt": expiresAt,
        },
      }
    );

    return res.json({ message: "Membership activated", plan, expiresAt });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

module.exports = { subscribe };
