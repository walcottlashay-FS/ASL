"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Planet extends Model {
    static associate(models) {
      Planet.belongsToMany(models.Star, {
        through: models.StarsPlanets,
        foreignKey: "PlanetId",
        otherKey: "StarId"
      });
    }
  }

  Planet.init(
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
      image: {
        type: DataTypes.STRING,
        allowNull: true
      }
    },
    {
      sequelize,
      modelName: "Planet"
    }
  );

  return Planet;
};