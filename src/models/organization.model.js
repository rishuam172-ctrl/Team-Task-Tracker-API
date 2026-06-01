import { DataTypes } from "sequelize";

export default (sequelize) => {
  const Organization = sequelize.define(
    "Organization",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: { msg: "Organization name cannot be empty" },
          len: { args: [2, 100], msg: "Name must be between 2–100 characters" },
        },
      },
      slug: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
        validate: {
          is: {
            args: /^[a-z0-9-]+$/,
            msg: "Slug may only contain lowercase letters, numbers, and hyphens",
          },
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: "organizations",
      indexes: [{ unique: true, fields: ["slug"] }],
    },
  );

  return Organization;
};
