const Book = require("../models/book");
const BookInstance = require("../models/bookinstance");
const { body, validationResult } = require("express-validator");

// Display list of all BookInstances.
exports.bookinstance_list = async (req, res, next) => {
  const allBookInstances = await BookInstance.find({}).populate("book").exec();
  res.render("bookinstance_list", {
    title: "Book Instance List",
    bookinstance_list: allBookInstances,
  });
};

// Display detail page for a specific BookInstance.
exports.bookinstance_detail = async (req, res, next) => {
  const bookinstance = await BookInstance.findById(req.params.id)
    .populate("book")
    .exec();
  res.render(`bookinstance_detail`, {
    bookinstance,
  });
};

// Display BookInstance create form on GET.
exports.bookinstance_create_get = async (req, res, next) => {
  const book_list = await Book.find().exec();
  res.render("bookinstance_form", {
    title: "Create Book Instance",
    book_list,
  });
};

// Handle BookInstance create on POST.
exports.bookinstance_create_post = [
  async (req, res, next) => {
    next();
  },
  body("book", "Book is required").isLength({ min: 1 }).escape(),
  body("imprint", "Imprint is required").isLength({ min: 1 }).escape(),
  body("status").escape(),
  body("due_back", "Invalid date")
    .optional({ values: "falsy" })
    .isISO8601()
    .toDate(),
  async (req, res, next) => {
    const errors = validationResult(req);

    const bookinstance = new BookInstance({
      book: req.body.book,
      imprint: req.body.imprint,
      due_back: req.body.due_back,
      status: req.body.status,
    });

    if (!errors.isEmpty()) {
      const book_list = await Book.find().exec();
      res.render("bookinstance_form", {
        title: "Create Book Instance",
        bookinstance,
        book_list,
        selected_book: bookinstance.book,
        errors: errors.array(),
      });
      return;
    }
    await bookinstance.save();
    res.redirect(bookinstance.url);
  },
];

// Display BookInstance delete form on GET.
exports.bookinstance_delete_get = async (req, res, next) => {
  const bookinstance = await BookInstance.findById(req.params.id);
  res.render("bookinstance_delete", {
    title: "Delete book instance",
    bookinstance,
  });
};

// Handle BookInstance delete on POST.
exports.bookinstance_delete_post = async (req, res, next) => {
  const bookinstance_id = req.body.bookinstance_id;
  await BookInstance.findByIdAndDelete(bookinstance_id);
  res.redirect("/catalog/bookinstances");
};

// Display BookInstance update form on GET.
exports.bookinstance_update_get = async (req, res, next) => {
  res.send("NOT IMPLEMENTED: BookInstance update GET");
};

// Handle bookinstance update on POST.
exports.bookinstance_update_post = async (req, res, next) => {
  res.send("NOT IMPLEMENTED: BookInstance update POST");
};
