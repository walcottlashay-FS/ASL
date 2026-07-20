const { Galaxy, Star } = require("../models");

exports.createGalaxy = async (req, res) => {
  try {
    const galaxy = await Galaxy.create(req.body);
    res.status(201).json(galaxy);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getGalaxies = async (req, res) => {
  try {
    const galaxies = await Galaxy.findAll({
      include: Star
    });
    res.json(galaxies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getGalaxy = async (req, res) => {
  try {
    const galaxy = await Galaxy.findByPk(req.params.id, {
      include: Star
    });

    if (!galaxy) {
      return res.status(404).json({ error: "Galaxy not found" });
    }

    res.json(galaxy);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateGalaxy = async (req, res) => {
  try {
    const galaxy = await Galaxy.findByPk(req.params.id);

    if (!galaxy) {
      return res.status(404).json({ error: "Galaxy not found" });
    }

    await galaxy.update(req.body);
    res.json(galaxy);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteGalaxy = async (req, res) => {
  try {
    const galaxy = await Galaxy.findByPk(req.params.id);

    if (!galaxy) {
      return res.status(404).json({ error: "Galaxy not found" });
    }

    await galaxy.destroy();
    res.json({ message: "Galaxy deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
