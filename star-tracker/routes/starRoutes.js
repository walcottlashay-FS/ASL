const express = require("express");
const controller = require("../controllers/starController");

const router = express.Router();

router.post("/", controller.createStar);
router.get("/", controller.getStars);
router.get("/:id", controller.getStar);
router.put("/:id", controller.updateStar);
router.delete("/:id", controller.deleteStar);

module.exports = router;
