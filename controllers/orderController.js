const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

async function createOrder(req, res) {
  try {
    const db = getDB();
    const orders = db.collection("orders");
    const users = db.collection("users");
    const books = db.collection("books");

    const { items = [] } = req.body;
    if (!items.length) return res.status(400).json({ message: "No items" });

    const user = await users.findOne({ _id: new ObjectId(req.user.id) });

    const bookIds = items.map((i) => new ObjectId(i.bookId));
    const bookList = await books.find({ _id: { $in: bookIds } }).toArray();

    const detailed = items.map((i) => {
      const b = bookList.find((x) => x._id.toString() === i.bookId);
      return {
        bookId: i.bookId,
        title: b?.title || "Unknown",
        imageUrl: b?.imageUrl || "",
        price: Number(b?.price || 0),
        qty: Number(i.qty || 1),
      };
    });

    const orderDoc = {
      userId: req.user.id,
      userEmail: user?.email,
      userName: user?.name,
      items: detailed,
      delivered: false,
      createdAt: new Date(),
    };

    const result = await orders.insertOne(orderDoc);

    return res.status(201).json({
      message: "Order placed",
      orderId: result.insertedId.toString(),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

async function myOrders(req, res) {
  try {
    const db = getDB();
    const orders = db.collection("orders");

    const list = await orders
      .find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .toArray();

    return res.json(list);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

module.exports = { createOrder, myOrders };
