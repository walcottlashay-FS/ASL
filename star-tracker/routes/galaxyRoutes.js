const express = require("express");
const controller = require("../controllers/galaxyController");

const router = express.Router();

router.post("/", controller.createGalaxy);
router.get("/", controller.getGalaxies);
router.get("/:id", controller.getGalaxy);
router.put("/:id", controller.updateGalaxy);
router.delete("/:id", controller.deleteGalaxy);

module.exports = router;
