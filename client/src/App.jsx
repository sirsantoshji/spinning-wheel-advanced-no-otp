import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Home: Register + Spin
function Home(){
  const [full_name,setName]=useState('');
  const [mobile,setMobile]=useState('');
  const [msg,setMsg]=useState('');

  async function register(e){
    e.preventDefault();
    try{
      const r = await axios.post('http://localhost:4000/api/register',{ full_name, mobile });
      setMsg(r.data.message);
    }catch(err){
      setMsg(err.response?.data?.error || 'error');
    }
  }

  async function spinNow(){
    try{
      const r = await axios.post('http://localhost:4000/api/spin',{ mobile });
      setMsg("You won: "+r.data.prize.name+" | Coupon: "+r.data.coupon);
    }catch(err){
      setMsg(err.response?.data?.error || 'Spin error');
    }
  }

  return (
    <div style={{padding:20}}>
      <h2>Spin Wheel</h2>
      <form onSubmit={register}>
        <input placeholder="Full Name" value={full_name} onChange={e=>setName(e.target.value)} /><br/><br/>
        <input placeholder="Mobile" value={mobile} onChange={e=>setMobile(e.target.value)} /><br/><br/>
        <button>Register</button>
      </form>
      <br/>
      <button onClick={spinNow}>SPIN NOW</button>
      <p>{msg}</p>
    </div>
  );
}

// Admin Panel
function Admin(){
  const [students,setStudents]=useState([]);
  const [prizes,setPrizes]=useState([]);
  const [name,setName]=useState('');
  const [weight,setWeight]=useState(1);
  const [qty,setQty]=useState('');

  async function load(){
    const s = await axios.get('http://localhost:4000/api/admin/students');
    setStudents(s.data.students);

    const p = await axios.get('http://localhost:4000/api/admin/prizes');
    setPrizes(p.data.prizes);
  }

  useEffect(()=>{ load(); },[]);

  async function addPrize(e){
    e.preventDefault();
    await axios.post('http://localhost:4000/api/admin/prizes',{
      name, weight, quantity:(qty===''?null:parseInt(qty))
    });
    setName(''); setWeight(1); setQty('');
    load();
  }

  return (
    <div style={{padding:20}}>
      <h2>Admin Panel</h2>

      <h3>Add Prize</h3>
      <form onSubmit={addPrize}>
        <input placeholder="Prize Name" value={name} onChange={e=>setName(e.target.value)} />
        <input placeholder="Weight" value={weight} onChange={e=>setWeight(e.target.value)} />
        <input placeholder="Quantity(blank=∞)" value={qty} onChange={e=>setQty(e.target.value)} />
        <button>Add</button>
      </form>

      <h3>Prizes</h3>
      <ul>
        {prizes.map(p=><li key={p.id}>{p.name} | weight:{p.weight} | qty:{p.quantity===null?'∞':p.quantity}</li>)}
      </ul>

      <h3>Students</h3>
      <table border="1" cellPadding="5">
        <thead><tr><th>ID</th><th>Name</th><th>Mobile</th><th>Has Spun?</th><th>Coupon</th></tr></thead>
        <tbody>
        {students.map(s=>(
          <tr key={s.id}>
            <td>{s.id}</td>
            <td>{s.full_name}</td>
            <td>{s.mobile}</td>
            <td>{s.has_spun?'Yes':'No'}</td>
            <td>{s.coupon_code||''}</td>
          </tr>
        ))}
        </tbody>
      </table>
    </div>
  );
}

export default function App(){
  const [tab,setTab]=useState('home');
  return (
    <div>
      <div style={{padding:10,background:'#ddd'}}>
        <button onClick={()=>setTab('home')}>Home</button>
        <button onClick={()=>setTab('admin')}>Admin</button>
      </div>
      {tab==='home'? <Home/>:<Admin/>}
    </div>
  );
}
