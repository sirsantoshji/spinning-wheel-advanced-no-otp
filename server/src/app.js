const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { sequelize, Student, Prize } = require('./models');
const { nanoid } = require('nanoid');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// health
app.get('/api/health', (req,res)=> res.json({ok:true}));

// register (NO OTP)
app.post('/api/register', async (req,res)=>{
  const { full_name, mobile } = req.body;
  if(!full_name || !mobile) return res.status(400).json({ error:'Missing fields' });

  try{
    const normalized = mobile.replace(/\s+/g,'');
    const [student, created] = await Student.findOrCreate({
      where: { mobile: normalized },
      defaults: { full_name: full_name }
    });

    if(!created){
      return res.status(409).json({ error: 'Mobile already registered' });
    }

    return res.json({ success:true, message: 'Registered', id: student.id });
  }catch(err){
    console.error(err);
    return res.status(500).json({ error:'server error' });
  }
});

// get wheel config
app.get('/api/wheel', async (req,res)=>{
  const prizes = await Prize.findAll();
  res.json({ prizes });
});

// spin logic
app.post('/api/spin', async (req,res)=>{
  const { mobile } = req.body;
  if(!mobile) return res.status(400).json({ error:'mobile required' });

  const normalized = mobile.replace(/\s+/g,'');
  const student = await Student.findOne({ where:{ mobile: normalized } });

  if(!student) return res.status(404).json({ error:'Not registered' });
  if(student.has_spun) return res.status(400).json({ error:'Already spun' });

  const prizes = await Prize.findAll();
  const available = prizes.filter(p => p.quantity === null || p.quantity > 0);
  if(available.length === 0) return res.status(400).json({ error:'No prizes left' });

  // weighted random
  const total = available.reduce((s,p)=> s+p.weight,0);
  let r = Math.random()*total;
  let chosen = available[0];

  for(const p of available){
    if(r < p.weight){ chosen = p; break; }
    r -= p.weight;
  }

  // generate coupon
  const coupon = (chosen.coupon_prefix || chosen.name).replace(/\s+/g,'').toUpperCase() + "-" + nanoid(6).toUpperCase();

  // update database
  const t = await sequelize.transaction();
  try{
    if(chosen.quantity !== null){
      chosen.quantity -= 1;
      await chosen.save({ transaction:t });
    }

    student.has_spun = true;
    student.coupon_code = coupon;
    await student.save({ transaction:t });

    await t.commit();
    return res.json({ success:true, prize:{ id:chosen.id, name:chosen.name }, coupon });
  }catch(err){
    await t.rollback();
    console.error(err);
    return res.status(500).json({ error:'Spin error' });
  }
});

// admin: students
app.get('/api/admin/students', async (req,res)=>{
  const students = await Student.findAll({ order:[['createdAt','DESC']] });
  res.json({ students });
});

// admin: prizes list
app.get('/api/admin/prizes', async (req,res)=>{
  const prizes = await Prize.findAll();
  res.json({ prizes });
});

// admin: add prize
app.post('/api/admin/prizes', async (req,res)=>{
  const { name, weight, quantity, coupon_prefix } = req.body;
  if(!name || !weight) return res.status(400).json({ error:'name & weight required' });

  const p = await Prize.create({
    name,
    weight: parseFloat(weight),
    quantity: quantity===''? null : parseInt(quantity),
    coupon_prefix: coupon_prefix || name
  });

  res.json({ success:true, prize:p });
});

const PORT = 4000;
async function start(){
  await sequelize.sync();
  app.listen(PORT, ()=> console.log("Server running on", PORT));
}
start();
