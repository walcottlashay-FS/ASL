const { Star, Galaxy, Planet } = require("../models");

function wantsHTML(req) {
  return (
    req.is("application/x-www-form-urlencoded") ||
    req.is("multipart/form-data") ||
    req.accepts(["html", "json"]) === "html"
  );
}

function getPlanetIds(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

exports.newStarForm = async (req, res) => {
  try {
    const [galaxies, planets] = await Promise.all([
      Galaxy.findAll({ order: [["name", "ASC"]] }),
      Planet.findAll({ order: [["name", "ASC"]] })
    ]);

    res.render("stars/new", {
      title: "Add Star",
      galaxies,
      planets
    });
  } catch (error) {
    res.status(500).render("error", {
      title: "Server Error",
      status: 500,
      message: error.message
    });
  }
};

exports.editStarForm = async (req, res) => {
  try {
    const [star, galaxies, planets] = await Promise.all([
      Star.findByPk(req.params.id, {
        include: [Galaxy, Planet]
      }),
      Galaxy.findAll({ order: [["name", "ASC"]] }),
      Planet.findAll({ order: [["name", "ASC"]] })
    ]);

    if (!star) {
      return res.status(404).render("error", {
        title: "Star Not Found",
        status: 404,
        message: "Star not found."
      });
    }

    const selectedPlanetIds = star.Planets.map((planet) => planet.id);

    res.render("stars/edit", {
      title: "Edit Star",
      star,
      galaxies,
      planets,
      selectedPlanetIds
    });
  } catch (error) {
    res.status(500).render("error", {
      title: "Server Error",
      status: 500,
      message: error.message
    });
  }
};

exports.createStar = async (req, res) => {
  try {
    const galaxy = await Galaxy.findByPk(req.body.GalaxyId);

    if (!galaxy) {
      if (wantsHTML(req)) {
        return res.status(400).render("error", {
          title: "Unable to Create Star",
          status: 400,
          message: "A valid galaxy is required."
        });
      }

      return res.status(400).json({
        error: "Valid GalaxyId is required"
      });
    }

    const starData = {
      ...req.body,
      image: req.file ? `/uploads/${req.file.filename}` : null
    };

    delete starData.planetIds;

    const star = await Star.create(starData);
    const planetIds = getPlanetIds(req.body.planetIds);

    if (planetIds.length > 0) {
      await star.setPlanets(planetIds);
    }

    if (wantsHTML(req)) {
      return res.redirect(303, `/stars/${star.id}`);
    }

    const result = await Star.findByPk(star.id, {
      include: [Galaxy, Planet]
    });

    res.status(201).json(result);
  } catch (error) {
    if (wantsHTML(req)) {
      return res.status(400).render("error", {
        title: "Unable to Create Star",
        status: 400,
        message: error.message
      });
    }

    res.status(400).json({ error: error.message });
  }
};

exports.getStars = async (req, res) => {
  try {
    const stars = await Star.findAll({
      include: [Galaxy, Planet],
      order: [["id", "ASC"]]
    });

    if (wantsHTML(req)) {
      return res.render("stars/index", {
        title: "Stars",
        stars
      });
    }

    res.json(stars);
  } catch (error) {
    if (wantsHTML(req)) {
      return res.status(500).render("error", {
        title: "Server Error",
        status: 500,
        message: error.message
      });
    }

    res.status(500).json({ error: error.message });
  }
};

exports.getStar = async (req, res) => {
  try {
    const star = await Star.findByPk(req.params.id, {
      include: [Galaxy, Planet]
    });

    if (!star) {
      if (wantsHTML(req)) {
        return res.status(404).render("error", {
          title: "Star Not Found",
          status: 404,
          message: "Star not found."
        });
      }

      return res.status(404).json({ error: "Star not found" });
    }

    if (wantsHTML(req)) {
      return res.render("stars/show", {
        title: star.name,
        star
      });
    }

    res.json(star);
  } catch (error) {
    if (wantsHTML(req)) {
      return res.status(500).render("error", {
        title: "Server Error",
        status: 500,
        message: error.message
      });
    }

    res.status(500).json({ error: error.message });
  }
};

exports.updateStar = async (req, res) => {
  try {
    const star = await Star.findByPk(req.params.id);

    if (!star) {
      if (wantsHTML(req)) {
        return res.status(404).render("error", {
          title: "Star Not Found",
          status: 404,
          message: "Star not found."
        });
      }

      return res.status(404).json({ error: "Star not found" });
    }

    if (req.body.GalaxyId) {
      const galaxy = await Galaxy.findByPk(req.body.GalaxyId);

      if (!galaxy) {
        if (wantsHTML(req)) {
          return res.status(400).render("error", {
            title: "Unable to Update Star",
            status: 400,
            message: "Galaxy not found."
          });
        }

        return res.status(400).json({ error: "Galaxy not found" });
      }
    }

    const starData = { ...req.body };
    delete starData.planetIds;

    if (req.file) {
      starData.image = `/uploads/${req.file.filename}`;
    }

    await star.update(starData);

    if (Object.prototype.hasOwnProperty.call(req.body, "planetIds")) {
      await star.setPlanets(getPlanetIds(req.body.planetIds));
    }

    if (wantsHTML(req)) {
      return res.redirect(303, `/stars/${star.id}`);
    }

    const result = await Star.findByPk(star.id, {
      include: [Galaxy, Planet]
    });

    res.json(result);
  } catch (error) {
    if (wantsHTML(req)) {
      return res.status(400).render("error", {
        title: "Unable to Update Star",
        status: 400,
        message: error.message
      });
    }

    res.status(400).json({ error: error.message });
  }
};

exports.deleteStar = async (req, res) => {
  try {
    const star = await Star.findByPk(req.params.id);

    if (!star) {
      if (wantsHTML(req)) {
        return res.status(404).render("error", {
          title: "Star Not Found",
          status: 404,
          message: "Star not found."
        });
      }

      return res.status(404).json({ error: "Star not found" });
    }

    await star.destroy();

    if (wantsHTML(req)) {
      return res.redirect(303, "/stars");
    }

    res.json({ message: "Star deleted successfully" });
  } catch (error) {
    if (wantsHTML(req)) {
      return res.status(500).render("error", {
        title: "Server Error",
        status: 500,
        message: error.message
      });
    }

    res.status(500).json({ error: error.message });
  }
};