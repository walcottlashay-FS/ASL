const express = require("express");
const { sequelize } = require("./models");

const galaxyRoutes = require("./routes/galaxyRoutes");
const starRoutes = require("./routes/starRoutes");
const planetRoutes = require("./routes/planetRoutes");

const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to the Star Tracker API",
    resources: ["/galaxies", "/stars", "/planets"]
  });
});

app.use("/galaxies", galaxyRoutes);
app.use("/stars", starRoutes);
app.use("/planets", planetRoutes);

app.use((req, res) => {
  res.status(404).json({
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
