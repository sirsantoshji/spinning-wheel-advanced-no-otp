const { sequelize, Prize } = require('./models');

async function seed(){
  await sequelize.sync({ force:false });
  const count = await Prize.count();

  if(count === 0){
    await Prize.bulkCreate([
      { name:'10% OFF', weight:5, quantity:null, coupon_prefix:'DISC10' },
      { name:'20% OFF', weight:3, quantity:null, coupon_prefix:'DISC20' },
      { name:'Free Course', weight:1, quantity:5, coupon_prefix:'FREECOURSE' },
      { name:'Try Again', weight:6, quantity:null, coupon_prefix:'TRY' }
    ]);
    console.log("Sample prizes added.");
  } else {
    console.log("Prizes already exist.");
  }
  process.exit();
}
seed();
