const { MongoClient, ServerApiVersion } = require("mongodb");

let client;
let db;

async function connectDB(uri) {
  if (db) return db;

  client = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
  });

  await client.connect();
  db = client.db(process.env.DB_NAME || "book-management");

  // ping
  await client.db("admin").command({ ping: 1 });
  console.log("✅ MongoDB connected");

  return db;
}

function getDB() {
  if (!db) throw new Error("DB not connected yet!");
  return db;
}

module.exports = { connectDB, getDB };
