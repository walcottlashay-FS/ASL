const { Planet, Star, Galaxy } = require("../models");

exports.createPlanet = async (req, res) => {
  try {
    const planet = await Planet.create(req.body);

    if (Array.isArray(req.body.starIds)) {
      await planet.setStars(req.body.starIds);
    }

    const result = await Planet.findByPk(planet.id, {
      include: {
        model: Star,
        include: Galaxy
      }
    });

    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getPlanets = async (req, res) => {
  try {
    const planets = await Planet.findAll({
      include: {
        model: Star,
        include: Galaxy
      }
    });

    res.json(planets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getPlanet = async (req, res) => {
  try {
    const planet = await Planet.findByPk(req.params.id, {
      include: {
        model: Star,
        include: Galaxy
      }
    });

    if (!planet) {
      return res.status(404).json({ error: "Planet not found" });
    }

    res.json(planet);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updatePlanet = async (req, res) => {
  try {
    const planet = await Planet.findByPk(req.params.id);

    if (!planet) {
      return res.status(404).json({ error: "Planet not found" });
    }

    await planet.update(req.body);

    if (Array.isArray(req.body.starIds)) {
      await planet.setStars(req.body.starIds);
    }

    const result = await Planet.findByPk(planet.id, {
      include: {
        model: Star,
        include: Galaxy
      }
    });

    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deletePlanet = async (req, res) => {
  try {
    const planet = await Planet.findByPk(req.params.id);

    if (!planet) {
      return res.status(404).json({ error: "Planet not found" });
    }

    await planet.destroy();
    res.json({ message: "Planet deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
