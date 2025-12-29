const bcrypt = require("bcryptjs");

async function seedAdmin(db) {
  const users = db.collection("users");

  const seedEmail = process.env.ADMIN_SEED_EMAIL;
  const seedPass = process.env.ADMIN_SEED_PASSWORD;

  if (!seedEmail || !seedPass) {
    console.log("ℹ️ ADMIN_SEED_EMAIL/PASSWORD missing, skip seeding.");
    return;
  }

  const passwordHash = await bcrypt.hash(seedPass, 10);
  const existing = await users.findOne({ email: seedEmail });

  if (!existing) {
    await users.insertOne({
      name: "Admin",
      email: seedEmail,
      passwordHash,
      role: "admin",
      membership: { plan: "elite", status: "active", expiresAt: null },
      createdAt: new Date(),
    });
    console.log("✅ Admin seeded (created):", seedEmail);
    return;
  }

  // ensure seed credentials always work
  await users.updateOne(
    { email: seedEmail },
    { $set: { role: "admin", passwordHash } }
  );

  console.log("✅ Admin seeded (updated role + password):", seedEmail);
}

module.exports = { seedAdmin };
