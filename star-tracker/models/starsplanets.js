"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class StarsPlanets extends Model {
    static associate(models) {
      StarsPlanets.belongsTo(models.Star, {
        foreignKey: "StarId"
      });

      StarsPlanets.belongsTo(models.Planet, {
        foreignKey: "PlanetId"
      });
    }
  }

  StarsPlanets.init(
    {
      StarId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      PlanetId: {
        type: DataTypes.INTEGER,
        allowNull: false
      }
    },
    {
      sequelize,
      modelName: "StarsPlanets",
      indexes: [
        {
          unique: true,
          fields: ["StarId", "PlanetId"]
        }
      ]
    }
  );

  return StarsPlanets;
};
