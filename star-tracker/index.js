const express = require("express");
const path = require("path");
const methodOverride = require("method-override");
const { sequelize } = require("./models");

const galaxyRoutes = require("./routes/galaxyRoutes");
const starRoutes = require("./routes/starRoutes");
const planetRoutes = require("./routes/planetRoutes");

const app = express();
const PORT = 3000;

// Configure Twig templates
app.set("view engine", "twig");
app.set("views", path.join(__dirname, "views"));

// Parse JSON and HTML form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Allow HTML forms to use PUT and DELETE
app.use(methodOverride("_method"));

// Make CSS and uploaded images accessible
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
  if (req.accepts(["html", "json"]) === "html") {
    return res.render("home", {
      title: "Star Tracker Library"
    });
  }

  return res.json({
    message: "Welcome to the Star Tracker API",
    resources: ["/galaxies", "/stars", "/planets"]
  });
});

app.use("/galaxies", galaxyRoutes);
app.use("/stars", starRoutes);
app.use("/planets", planetRoutes);

// Handle routes that do not exist
app.use((req, res) => {
  if (req.accepts(["html", "json"]) === "html") {
    return res.status(404).render("error", {
      title: "Page Not Found",
      status: 404,
      message: "The page you requested could not be found."
    });
  }

  return res.status(404).json({
    error: "Route not found"
  });
});

async function startServer() {
  try {
    await sequelize.authenticate();

    app.listen(PORT, () => {
      console.log(`Star Tracker API running at http://localhost:${PORT}`);
      console.log("MySQL database connection successful");
    });
  } catch (error) {
    console.error("Unable to start the API:", error);
    process.exit(1);
  }
}

startServer();