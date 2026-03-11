const router = require("express").Router();

// Temporary dummy route
router.get("/", (req, res) => {
  res.json([
    { _id: 1, name: "John Doe" },
    { _id: 2, name: "Jane Smith" }
  ]);
});

module.exports = router;