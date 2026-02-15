const author = require("../models/author");
const Author = require("../models/author");
const Book = require("../models/book");
const { body, validationResult } = require("express-validator");
const debug = require("debug")("author");

// Display list of all Authors.
exports.author_list = async (req, res, next) => {
  const author_list = await Author.find(
    {},
    "first_name family_name date_of_birth date_of_death",
  )
    .sort({ name: 1 })
    .exec();
  res.render("author_list", { title: "All Authors", author_list });
};

// Display detail page for a specific Author.
exports.author_detail = async (req, res, next) => {
  const [author, author_books] = await Promise.all([
    Author.findById(req.params.id).exec(),
    Book.find({ author: req.params.id }).sort({ title: 1 }).exec(),
  ]);
  res.render(`author_detail`, {
    author,
    author_books,
  });
};

// Display Author create form on GET.
exports.author_create_get = async (req, res, next) => {
  res.render("author_form", {
    title: "Create Author",
  });
};

// Handle Author create on POST.
exports.author_create_post = [
  body("first_name")
    .trim()
    .isLength({ min: 1 })
    .escape()
    .withMessage("First name must be specified.")
    .isAlphanumeric()
    .withMessage("First name has non-alphanumeric characters."),
  body("family_name")
    .trim()
    .isLength({ min: 1 })
    .escape()
    .withMessage("Family name must be specified.")
    .isAlphanumeric()
    .withMessage("Family name has non-alphanumeric characters."),
  body("date_of_birth", "Invalid date of birth")
    .optional({ values: "falsy" })
    .isISO8601()
    .toDate(),
  body("date_of_death", "Invalid date of birth")
    .optional({ values: "falsy" })
    .isISO8601()
    .toDate(),
  async (req, res, next) => {
    const errors = validationResult(req);
    const author = new Author({
      first_name: req.body.first_name,
      family_name: req.body.family_name,
      date_of_birth: req.body.date_of_birth,
      date_of_death: req.body.date_of_death,
    });

    if (!errors.isEmpty()) {
      res.render("author_form", {
        title: "Create Author",
        author,
        errors: errors.array(),
      });
      return;
    }

    await author.save();
    res.redirect(author.url);
  },
];

// Display Author delete form on GET.
exports.author_delete_get = async (req, res, next) => {
  const [author, author_books] = await Promise.all([
    Author.findById(req.params.id).exec(),
    Book.find({ author: req.params.id }, "title summary").exec(),
  ]);
  if (!author) {
    res.redirect("/catalog/authors");
    return;
  }
  res.render("author_delete", {
    title: "Delete Author",
    author,
    author_books,
  });
};

// Handle Author delete on POST.
exports.author_delete_post = async (req, res, next) => {
  const authorId = req.body.authorId;
  const [author, author_books] = await Promise.all([
    Author.findById(authorId).exec(),
    Book.find({ author: authorId }, "title summary").exec(),
  ]);
  if (author_books.length > 0) {
    res.render("author_delete", {
      title: "Delete Author",
      author_books,
      author,
    });
    return;
  }
  await Author.findByIdAndDelete(req.body.authorid);
  res.redirect("/catalog/authors");
};

// Display Author update form on GET.
exports.author_update_get = async (req, res, next) => {
  const author = await Author.findById(req.params.id).exec();
  if (author === null) {
    // No results.
    debug(`id not found on update: ${req.params.id}`);
    const err = new Error("Author not found");
    err.status = 404;
    return next(err);
  }

  res.render("author_form", { title: "Update Author", author });
};

// Handle Author update on POST.
exports.author_update_post = [
  async (req, res, next) => {
    next();
  },
  body("first_name")
    .trim()
    .isLength({ min: 1 })
    .escape()
    .withMessage("First name must be specified.")
    .isAlphanumeric()
    .withMessage("First name has non-alphanumeric characters."),
  body("family_name")
    .trim()
    .isLength({ min: 1 })
    .escape()
    .withMessage("Family name must be specified.")
    .isAlphanumeric()
    .withMessage("Family name has non-alphanumeric characters."),
  body("date_of_birth", "Invalid date of birth")
    .optional({ values: "falsy" })
    .isISO8601()
    .toDate(),
  body("date_of_death", "Invalid date of birth")
    .optional({ values: "falsy" })
    .isISO8601()
    .toDate(),
  async (req, res, next) => {
    const errors = validationResult(req);
    console.log(
      "date_of_birth",
      req.body.date_of_birth,
      req.body.date_of_death,
      errors,
    );
    const author = new Author({
      first_name: req.body.first_name,
      family_name: req.body.family_name,
      date_of_birth: req.body.date_of_birth,
      date_of_death: req.body.date_of_death,
    });
    if (!errors.isEmpty()) {
      res.render("author_form", {
        author,
        errors: errors.array(),
      });
      return;
    }
    await author.save();
    res.redirect(author.url);
  },
];
