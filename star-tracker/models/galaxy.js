"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Galaxy extends Model {
    static associate(models) {
      Galaxy.hasMany(models.Star, {
        foreignKey: "GalaxyId",
        onDelete: "CASCADE"
      });
    }
  }

  Galaxy.init(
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
      modelName: "Galaxy"
    }
  );

  return Galaxy;
};