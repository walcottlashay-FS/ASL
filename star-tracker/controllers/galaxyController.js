const { Galaxy, Star } = require("../models");

function wantsHTML(req) {
  return (
    req.is("application/x-www-form-urlencoded") ||
    req.is("multipart/form-data") ||
    req.accepts(["html", "json"]) === "html"
  );
}

exports.newGalaxyForm = (req, res) => {
  res.render("galaxies/new", {
    title: "Add Galaxy"
  });
};

exports.editGalaxyForm = async (req, res) => {
  try {
    const galaxy = await Galaxy.findByPk(req.params.id);

    if (!galaxy) {
      return res.status(404).render("error", {
        title: "Galaxy Not Found",
        status: 404,
        message: "Galaxy not found."
      });
    }

    res.render("galaxies/edit", {
      title: "Edit Galaxy",
      galaxy
    });
  } catch (error) {
    res.status(500).render("error", {
      title: "Server Error",
      status: 500,
      message: error.message
    });
  }
};

exports.createGalaxy = async (req, res) => {
  try {
    const galaxyData = {
      ...req.body,
      image: req.file ? `/uploads/${req.file.filename}` : null
    };

    const galaxy = await Galaxy.create(galaxyData);

    if (wantsHTML(req)) {
      return res.redirect(303, `/galaxies/${galaxy.id}`);
    }

    res.status(201).json(galaxy);
  } catch (error) {
    if (wantsHTML(req)) {
      return res.status(400).render("error", {
        title: "Unable to Create Galaxy",
        status: 400,
        message: error.message
      });
    }

    res.status(400).json({ error: error.message });
  }
};

exports.getGalaxies = async (req, res) => {
  try {
    const galaxies = await Galaxy.findAll({
      include: Star,
      order: [["id", "ASC"]]
    });

    if (wantsHTML(req)) {
      return res.render("galaxies/index", {
        title: "Galaxies",
        galaxies
      });
    }

    res.json(galaxies);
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

exports.getGalaxy = async (req, res) => {
  try {
    const galaxy = await Galaxy.findByPk(req.params.id, {
      include: Star
    });

    if (!galaxy) {
      if (wantsHTML(req)) {
        return res.status(404).render("error", {
          title: "Galaxy Not Found",
          status: 404,
          message: "Galaxy not found."
        });
      }

      return res.status(404).json({ error: "Galaxy not found" });
    }

    if (wantsHTML(req)) {
      return res.render("galaxies/show", {
        title: galaxy.name,
        galaxy
      });
    }

    res.json(galaxy);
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

exports.updateGalaxy = async (req, res) => {
  try {
    const galaxy = await Galaxy.findByPk(req.params.id);

    if (!galaxy) {
      if (wantsHTML(req)) {
        return res.status(404).render("error", {
          title: "Galaxy Not Found",
          status: 404,
          message: "Galaxy not found."
        });
      }

      return res.status(404).json({ error: "Galaxy not found" });
    }

    const galaxyData = { ...req.body };

    if (req.file) {
      galaxyData.image = `/uploads/${req.file.filename}`;
    }

    await galaxy.update(galaxyData);

    if (wantsHTML(req)) {
      return res.redirect(303, `/galaxies/${galaxy.id}`);
    }

    res.json(galaxy);
  } catch (error) {
    if (wantsHTML(req)) {
      return res.status(400).render("error", {
        title: "Unable to Update Galaxy",
        status: 400,
        message: error.message
      });
    }

    res.status(400).json({ error: error.message });
  }
};

exports.deleteGalaxy = async (req, res) => {
  try {
    const galaxy = await Galaxy.findByPk(req.params.id);

    if (!galaxy) {
      if (wantsHTML(req)) {
        return res.status(404).render("error", {
          title: "Galaxy Not Found",
          status: 404,
          message: "Galaxy not found."
        });
      }

      return res.status(404).json({ error: "Galaxy not found" });
    }

    await galaxy.destroy();

    if (wantsHTML(req)) {
      return res.redirect(303, "/galaxies");
    }

    res.json({ message: "Galaxy deleted successfully" });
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