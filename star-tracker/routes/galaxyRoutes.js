const express = require("express");
const controller = require("../controllers/galaxyController");
const upload = require("../middleware/upload");

const router = express.Router();

// HTML form pages
router.get("/new", controller.newGalaxyForm);
router.get("/:id/edit", controller.editGalaxyForm);

// CRUD routes
router.post("/", upload.single("image"), controller.createGalaxy);
router.get("/", controller.getGalaxies);
router.get("/:id", controller.getGalaxy);
router.put("/:id", upload.single("image"), controller.updateGalaxy);
router.delete("/:id", controller.deleteGalaxy);

module.exports = router;