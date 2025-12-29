const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

async function createBook(req, res) {
  try {
    const db = getDB();
    const books = db.collection("books");

    const doc = { ...req.body, createdAt: new Date() };
    const result = await books.insertOne(doc);

    return res.status(201).json(result);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

async function getBooks(req, res) {
  try {
    const db = getDB();
    const books = db.collection("books");

    const {
      page = 1,
      limit = 8,
      sortBy = "title",
      order = "asc",
      search = "",
      genre = "",
    } = req.query;

    const currentPage = Math.max(1, parseInt(page));
    const perPage = Math.max(1, parseInt(limit));
    const skip = (currentPage - 1) * perPage;

    const filter = {};
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
      ];
    }
    if (genre) filter.genre = genre;

    const sort = { [sortBy]: order === "desc" ? -1 : 1 };

    const [items, total] = await Promise.all([
      books.find(filter).sort(sort).skip(skip).limit(perPage).toArray(),
      books.countDocuments(filter),
    ]);

    return res.json({
      books: items,
      totalBooks: total,
      currentPage,
      totalPages: Math.ceil(total / perPage),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

async function getBook(req, res) {
  try {
    const db = getDB();
    const books = db.collection("books");

    const book = await books.findOne({ _id: new ObjectId(req.params.id) });
    if (!book) return res.status(404).json({ message: "Book not found" });

    return res.json(book);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

async function updateBook(req, res) {
  try {
    const db = getDB();
    const books = db.collection("books");

    const result = await books.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body }
    );

    return res.json(result);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

async function deleteBook(req, res) {
  try {
    const db = getDB();
    const books = db.collection("books");

    const result = await books.deleteOne({ _id: new ObjectId(req.params.id) });
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

module.exports = { createBook, getBooks, getBook, updateBook, deleteBook };
