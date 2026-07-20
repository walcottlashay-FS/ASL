"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("StarsPlanets", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      StarId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "Stars",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },
      PlanetId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "Planets",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    await queryInterface.addConstraint("StarsPlanets", {
      fields: ["StarId", "PlanetId"],
      type: "unique",
      name: "stars_planets_unique"
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("StarsPlanets");
  }
};
