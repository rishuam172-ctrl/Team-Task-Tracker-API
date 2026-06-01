import { Sequelize } from 'sequelize';
import config from './config.js';

const dbOptions = {
  host: config.db.host,
  port: config.db.port,
  dialect: config.db.dialect,
  logging: false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    underscored: true,
    timestamps: true,
  },
  dialectOptions: config.db.ssl
    ? {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      }
    : undefined,
};

const sequelize = config.db.url
  ? new Sequelize(config.db.url, dbOptions)
  : new Sequelize(
      config.db.name,
      config.db.user,
      config.db.password,
      dbOptions,
    );

export default sequelize;
