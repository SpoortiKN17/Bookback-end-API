const Book = require("../models/Book");

// Add Book
const addBook = async (req, res) => {
  try {

    const { title, author, genre, totalCopies } = req.body;

    if (!title || !author || !totalCopies) {
      return res.status(400).json({
        message: "Title, Author and Total Copies are required"
      });
    }

    const existingBook = await Book.findOne({ title, author });

    if (existingBook) {
      return res.status(400).json({
        message: "Book already exists"
      });
    }

    const book = await Book.create({
      title,
      author,
      genre,
      totalCopies,
      availableCopies: totalCopies
    });

    res.status(201).json(book);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Get All Books
const getBooks = async (req, res) => {

  try {

    const filter = {};

    if (req.query.search) {
      filter.title = {
        $regex: req.query.search,
        $options: "i"
      };
    }

    if (req.query.genre) {
      filter.genre = req.query.genre;
    }

    const books = await Book.find(filter).sort({
      createdAt: -1
    });

    res.status(200).json({
      count: books.length,
      books
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Get Book By Id
const getBookById = async (req, res) => {

  try {

    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    res.status(200).json(book);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Update Book
const updateBook = async (req, res) => {

  try {

    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    const borrowed = book.totalCopies - book.availableCopies;

    if (req.body.totalCopies && req.body.totalCopies < borrowed) {
      return res.status(400).json({
        message: "Cannot reduce total copies"
      });
    }

    Object.assign(book, req.body);

    if (req.body.totalCopies) {
      book.availableCopies = req.body.totalCopies - borrowed;
    }

    await book.save();

    res.status(200).json(book);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Delete Book
const deleteBook = async (req, res) => {

  try {

    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    if (book.availableCopies !== book.totalCopies) {
      return res.status(400).json({
        message: "Book currently borrowed"
      });
    }

    await Book.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Book deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

module.exports = {
  addBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook
};