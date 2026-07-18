const BorrowRecord = require("../models/BorrowRecord");
const User = require("../models/User");
const Book = require("../models/Book");

const BORROW_LIMIT = 3;

// Borrow Book
const borrowBook = async (req, res) => {

  try {

    const { userId, bookId } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    if (book.availableCopies <= 0) {
      return res.status(400).json({
        message: "Book unavailable"
      });
    }

    const activeBorrow = await BorrowRecord.countDocuments({
      user: userId,
      status: "borrowed"
    });

    if (activeBorrow >= BORROW_LIMIT) {
      return res.status(400).json({
        message: "Borrow limit reached"
      });
    }

    const alreadyBorrowed = await BorrowRecord.findOne({
      user: userId,
      book: bookId,
      status: "borrowed"
    });

    if (alreadyBorrowed) {
      return res.status(400).json({
        message: "Book already borrowed"
      });
    }

    book.availableCopies--;
    await book.save();

    const record = await BorrowRecord.create({
      user: userId,
      book: bookId
    });

    res.status(201).json(record);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};

// Return Book
const returnBook = async (req, res) => {

  try {

    const { userId, bookId } = req.body;

    const record = await BorrowRecord.findOne({
      user: userId,
      book: bookId,
      status: "borrowed"
    });

    if (!record) {
      return res.status(404).json({
        message: "Borrow record not found"
      });
    }

    record.status = "returned";
    record.returnedAt = new Date();

    await record.save();

    const book = await Book.findById(bookId);

    book.availableCopies++;

    await book.save();

    res.status(200).json(record);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};

// User Borrow History
const getUserBorrowHistory = async (req, res) => {

  try {

    const records = await BorrowRecord.find({
      user: req.query.userId
    })
      .populate("book")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: records.length,
      records
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};

// All Borrow Records
const getAllBorrowRecords = async (req, res) => {

  try {

    const records = await BorrowRecord.find()
      .populate("user", "username email")
      .populate("book", "title author")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: records.length,
      records
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};

module.exports = {
  borrowBook,
  returnBook,
  getUserBorrowHistory,
  getAllBorrowRecords
};