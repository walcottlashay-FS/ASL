const express = require("express");
const controller = require("../controllers/planetController");
const upload = require("../middleware/upload");

const router = express.Router();

// HTML form pages
router.get("/new", controller.newPlanetForm);
router.get("/:id/edit", controller.editPlanetForm);

// CRUD routes
router.post("/", upload.single("image"), controller.createPlanet);
router.get("/", controller.getPlanets);
router.get("/:id", controller.getPlanet);
router.put("/:id", upload.single("image"), controller.updatePlanet);
router.delete("/:id", controller.deletePlanet);

module.exports = router;