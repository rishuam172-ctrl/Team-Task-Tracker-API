import { Sequelize } from "sequelize";
import config from "../config/config.js";

// Import models
import OrganizationFactory from "./organization.model.js";
import UserFactory from "./user.model.js";
import ProjectFactory from "./project.model.js";
import TaskFactory from "./task.model.js";
import RefreshTokenFactory from "./refreshToken.model.js";
import sequelize from "../config/db.js";

const Organization = OrganizationFactory(sequelize);
const User = UserFactory(sequelize);
const Project = ProjectFactory(sequelize);
const Task = TaskFactory(sequelize);
const RefreshToken = RefreshTokenFactory(sequelize);

// Associations
// Organization - Users (one-to-many)
Organization.hasMany(User, { foreignKey: "organization_id", as: "members" });
User.belongsTo(Organization, {
  foreignKey: "organization_id",
  as: "organization",
});

// Organization - Projects (one-to-many)
Organization.hasMany(Project, {
  foreignKey: "organization_id",
  as: "projects",
});
Project.belongsTo(Organization, {
  foreignKey: "organization_id",
  as: "organization",
});

// Project - Tasks (one-to-many)
Project.hasMany(Task, { foreignKey: "project_id", as: "tasks" });
Task.belongsTo(Project, { foreignKey: "project_id", as: "project" });

// User - Tasks (assignee, one-to-many)
User.hasMany(Task, { foreignKey: "assignee_id", as: "assignedTasks" });
Task.belongsTo(User, { foreignKey: "assignee_id", as: "assignee" });

// User - Tasks (creator, one-to-many)
User.hasMany(Task, { foreignKey: "created_by", as: "createdTasks" });
Task.belongsTo(User, { foreignKey: "created_by", as: "creator" });

// User - RefreshTokens
User.hasMany(RefreshToken, { foreignKey: "user_id", as: "refreshTokens" });
RefreshToken.belongsTo(User, { foreignKey: "user_id", as: "user" });

const db = {
  sequelize,
  Sequelize,
  Organization,
  User,
  Project,
  Task,
  RefreshToken,
};

export {
  sequelize,
  Sequelize,
  Organization,
  User,
  Project,
  Task,
  RefreshToken,
};

export default db;
