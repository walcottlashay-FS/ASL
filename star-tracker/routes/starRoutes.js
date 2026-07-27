const express = require("express");
const controller = require("../controllers/starController");
const upload = require("../middleware/upload");

const router = express.Router();

// HTML form pages
router.get("/new", controller.newStarForm);
router.get("/:id/edit", controller.editStarForm);

// CRUD routes
router.post("/", upload.single("image"), controller.createStar);
router.get("/", controller.getStars);
router.get("/:id", controller.getStar);
router.put("/:id", upload.single("image"), controller.updateStar);
router.delete("/:id", controller.deleteStar);

module.exports = router;