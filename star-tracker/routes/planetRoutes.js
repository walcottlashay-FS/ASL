const express = require("express");
const controller = require("../controllers/planetController");

const router = express.Router();

router.post("/", controller.createPlanet);
router.get("/", controller.getPlanets);
router.get("/:id", controller.getPlanet);
router.put("/:id", controller.updatePlanet);
router.delete("/:id", controller.deletePlanet);

module.exports = router;
