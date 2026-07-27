"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Star extends Model {
    static associate(models) {
      Star.belongsTo(models.Galaxy, {
        foreignKey: "GalaxyId"
      });

      Star.belongsToMany(models.Planet, {
        through: models.StarsPlanets,
        foreignKey: "StarId",
        otherKey: "PlanetId"
      });
    }
  }

  Star.init(
    {
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      size: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      GalaxyId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      image: {
        type: DataTypes.STRING,
        allowNull: true
      }
    },
    {
      sequelize,
      modelName: "Star"
    }
  );

  return Star;
};