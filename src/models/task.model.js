import { DataTypes } from "sequelize";

const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
const STATUSES = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE", "BLOCKED"];

const STATUS_TRANSITIONS = {
  TODO: ["IN_PROGRESS", "BLOCKED"],
  IN_PROGRESS: ["IN_REVIEW", "BLOCKED"],
  IN_REVIEW: ["DONE", "IN_PROGRESS", "BLOCKED"],
  DONE: [],
  BLOCKED: ["TODO", "IN_PROGRESS", "IN_REVIEW"],
};

export default (sequelize) => {
  const Task = sequelize.define(
    "Task",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      project_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "projects", key: "id" },
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
          notEmpty: { msg: "Title cannot be empty" },
          len: { args: [2, 255], msg: "Title must be 2–255 characters" },
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      priority: {
        type: DataTypes.ENUM(...PRIORITIES),
        allowNull: false,
        defaultValue: "MEDIUM",
      },
      status: {
        type: DataTypes.ENUM(...STATUSES),
        allowNull: false,
        defaultValue: "TODO",
      },
      assignee_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: "users", key: "id" },
      },
      created_by: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
      },
      due_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        validate: {
          isDate: { msg: "due_date must be a valid date" },
          isFuture(value) {
            if (value && new Date(value) <= new Date()) {
              throw new Error("due_date must be a future date");
            }
          },
        },
      },
    },
    {
      tableName: "tasks",
      indexes: [
        { fields: ["status"] },
        { fields: ["assignee_id"] },
        { fields: ["due_date"] },
        { fields: ["project_id"] },
        { fields: ["priority"] },
        { fields: ["assignee_id", "status"] },
      ],
    },
  );

  Task.prototype.canTransitionTo = function (newStatus) {
    const allowed = STATUS_TRANSITIONS[this.status] || [];
    return allowed.includes(newStatus);
  };

  Task.PRIORITIES = PRIORITIES;
  Task.STATUSES = STATUSES;
  Task.STATUS_TRANSITIONS = STATUS_TRANSITIONS;

  return Task;
};
