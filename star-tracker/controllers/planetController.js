const { Planet, Star, Galaxy } = require("../models");

function wantsHTML(req) {
  return (
    req.is("application/x-www-form-urlencoded") ||
    req.is("multipart/form-data") ||
    (req.get("accept") || "").includes("text/html")
  );
}

function getStarIds(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

exports.newPlanetForm = async (req, res) => {
  try {
    const stars = await Star.findAll({
      include: Galaxy,
      order: [["name", "ASC"]]
    });

    res.render("planets/new", {
      title: "Add Planet",
      stars
    });
  } catch (error) {
    res.status(500).render("error", {
      title: "Server Error",
      status: 500,
      message: error.message
    });
  }
};

exports.editPlanetForm = async (req, res) => {
  try {
    const [planet, stars] = await Promise.all([
      Planet.findByPk(req.params.id, {
        include: {
          model: Star,
          include: Galaxy
        }
      }),
      Star.findAll({
        include: Galaxy,
        order: [["name", "ASC"]]
      })
    ]);

    if (!planet) {
      return res.status(404).render("error", {
        title: "Planet Not Found",
        status: 404,
        message: "Planet not found."
      });
    }

    const selectedStarIds = planet.Stars.map((star) => star.id);

    res.render("planets/edit", {
      title: "Edit Planet",
      planet,
      stars,
      selectedStarIds
    });
  } catch (error) {
    res.status(500).render("error", {
      title: "Server Error",
      status: 500,
      message: error.message
    });
  }
};

exports.createPlanet = async (req, res) => {
  try {
    const planetData = {
      ...req.body,
      image: req.file ? `/uploads/${req.file.filename}` : null
    };

    delete planetData.starIds;

    const planet = await Planet.create(planetData);
    const starIds = getStarIds(req.body.starIds);

    if (starIds.length > 0) {
      await planet.setStars(starIds);
    }

    if (wantsHTML(req)) {
      return res.redirect(303, `/planets/${planet.id}`);
    }

    const result = await Planet.findByPk(planet.id, {
      include: {
        model: Star,
        include: Galaxy
      }
    });

    res.status(201).json(result);
  } catch (error) {
    if (wantsHTML(req)) {
      return res.status(400).render("error", {
        title: "Unable to Create Planet",
        status: 400,
        message: error.message
      });
    }

    res.status(400).json({ error: error.message });
  }
};

exports.getPlanets = async (req, res) => {
  try {
    const planets = await Planet.findAll({
      include: {
        model: Star,
        include: Galaxy
      },
      order: [["id", "ASC"]]
    });

    if (wantsHTML(req)) {
      return res.render("planets/index", {
        title: "Planets",
        planets
      });
    }

    res.json(planets);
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

exports.getPlanet = async (req, res) => {
  try {
    const planet = await Planet.findByPk(req.params.id, {
      include: {
        model: Star,
        include: Galaxy
      }
    });

    if (!planet) {
      if (wantsHTML(req)) {
        return res.status(404).render("error", {
          title: "Planet Not Found",
          status: 404,
          message: "Planet not found."
        });
      }

      return res.status(404).json({ error: "Planet not found" });
    }

    if (wantsHTML(req)) {
      return res.render("planets/show", {
        title: planet.name,
        planet
      });
    }

    res.json(planet);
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

exports.updatePlanet = async (req, res) => {
  try {
    const planet = await Planet.findByPk(req.params.id);

    if (!planet) {
      if (wantsHTML(req)) {
        return res.status(404).render("error", {
          title: "Planet Not Found",
          status: 404,
          message: "Planet not found."
        });
      }

      return res.status(404).json({ error: "Planet not found" });
    }

    const planetData = { ...req.body };
    delete planetData.starIds;

    if (req.file) {
      planetData.image = `/uploads/${req.file.filename}`;
    }

    await planet.update(planetData);

    if (Object.prototype.hasOwnProperty.call(req.body, "starIds")) {
      await planet.setStars(getStarIds(req.body.starIds));
    }

    if (wantsHTML(req)) {
      return res.redirect(303, `/planets/${planet.id}`);
    }

    const result = await Planet.findByPk(planet.id, {
      include: {
        model: Star,
        include: Galaxy
      }
    });

    res.json(result);
  } catch (error) {
    if (wantsHTML(req)) {
      return res.status(400).render("error", {
        title: "Unable to Update Planet",
        status: 400,
        message: error.message
      });
    }

    res.status(400).json({ error: error.message });
  }
};

exports.deletePlanet = async (req, res) => {
  try {
    const planet = await Planet.findByPk(req.params.id);

    if (!planet) {
      if (wantsHTML(req)) {
        return res.status(404).render("error", {
          title: "Planet Not Found",
          status: 404,
          message: "Planet not found."
        });
      }

      return res.status(404).json({ error: "Planet not found" });
    }

    await planet.destroy();

    if (wantsHTML(req)) {
      return res.redirect(303, "/planets");
    }

    res.json({ message: "Planet deleted successfully" });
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