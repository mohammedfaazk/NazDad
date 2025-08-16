const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig
);

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.User = require('./User')(sequelize, Sequelize);
db.Brand = require('./Brand')(sequelize, Sequelize);
db.CarModel = require('./CarModel')(sequelize, Sequelize);
db.SparePart = require('./SparePart')(sequelize, Sequelize);
db.Category = require('./Category')(sequelize, Sequelize);
db.Cart = require('./Cart')(sequelize, Sequelize);
db.CartItem = require('./CartItem')(sequelize, Sequelize);
db.Order = require('./Order')(sequelize, Sequelize);
db.OrderItem = require('./OrderItem')(sequelize, Sequelize);
db.Address = require('./Address')(sequelize, Sequelize);
db.Review = require('./Review')(sequelize, Sequelize);
db.Wishlist = require('./Wishlist')(sequelize, Sequelize);

Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

module.exports = db;