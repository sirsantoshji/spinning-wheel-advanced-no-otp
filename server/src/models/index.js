const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect:'sqlite',
  storage: path.join(__dirname, '..', '..', 'database.sqlite'),
  logging:false
});

const Student = sequelize.define('Student',{
  id:{ type:DataTypes.INTEGER, autoIncrement:true, primaryKey:true },
  full_name:{ type:DataTypes.STRING, allowNull:false },
  mobile:{ type:DataTypes.STRING, allowNull:false, unique:true },
  has_spun:{ type:DataTypes.BOOLEAN, defaultValue:false },
  coupon_code:{ type:DataTypes.STRING }
},{ timestamps:true });

const Prize = sequelize.define('Prize',{
  id:{ type:DataTypes.INTEGER, autoIncrement:true, primaryKey:true },
  name:{ type:DataTypes.STRING, allowNull:false },
  weight:{ type:DataTypes.FLOAT, defaultValue:1 },
  quantity:{ type:DataTypes.INTEGER, allowNull:true },
  coupon_prefix:{ type:DataTypes.STRING, allowNull:true }
},{ timestamps:true });

module.exports = { sequelize, Student, Prize };
