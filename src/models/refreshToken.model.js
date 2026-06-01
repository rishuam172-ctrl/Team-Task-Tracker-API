import { DataTypes } from "sequelize";

export default (sequelize) => {
  const RefreshToken = sequelize.define(
    "RefreshToken",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
      },
      token_hash: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      is_revoked: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      ip_address: {
        type: DataTypes.STRING(45),
        allowNull: true,
      },
      user_agent: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      replaced_by: {
        type: DataTypes.UUID,
        allowNull: true,
      },
    },
    {
      tableName: "refresh_tokens",
      indexes: [
        { fields: ["user_id"] },
        { fields: ["token_hash"] },
        { fields: ["expires_at"] },
        { fields: ["is_revoked"] },
      ],
    },
  );

  RefreshToken.prototype.isExpired = function () {
    return new Date() > new Date(this.expires_at);
  };

  RefreshToken.prototype.isActive = function () {
    return !this.is_revoked && !this.isExpired();
  };

  return RefreshToken;
};
