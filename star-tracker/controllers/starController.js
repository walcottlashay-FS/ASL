const { Star, Galaxy, Planet } = require("../models");

exports.createStar = async (req, res) => {
  try {
    const galaxy = await Galaxy.findByPk(req.body.GalaxyId);

    if (!galaxy) {
      return res.status(400).json({ error: "Valid GalaxyId is required" });
    }

    const star = await Star.create(req.body);

    if (Array.isArray(req.body.planetIds)) {
      await star.setPlanets(req.body.planetIds);
    }

    const result = await Star.findByPk(star.id, {
      include: [Galaxy, Planet]
    });

    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getStars = async (req, res) => {
  try {
    const stars = await Star.findAll({
      include: [Galaxy, Planet]
    });
    res.json(stars);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getStar = async (req, res) => {
  try {
    const star = await Star.findByPk(req.params.id, {
      include: [Galaxy, Planet]
    });

    if (!star) {
      return res.status(404).json({ error: "Star not found" });
    }

    res.json(star);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateStar = async (req, res) => {
  try {
    const star = await Star.findByPk(req.params.id);

    if (!star) {
      return res.status(404).json({ error: "Star not found" });
    }

    if (req.body.GalaxyId) {
      const galaxy = await Galaxy.findByPk(req.body.GalaxyId);

      if (!galaxy) {
        return res.status(400).json({ error: "Galaxy not found" });
      }
    }

    await star.update(req.body);

    if (Array.isArray(req.body.planetIds)) {
      await star.setPlanets(req.body.planetIds);
    }

    const result = await Star.findByPk(star.id, {
      include: [Galaxy, Planet]
    });

    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteStar = async (req, res) => {
  try {
    const star = await Star.findByPk(req.params.id);

    if (!star) {
      return res.status(404).json({ error: "Star not found" });
    }

    await star.destroy();
    res.json({ message: "Star deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
