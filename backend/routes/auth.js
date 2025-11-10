const express = require('express');
const router = express.Router();
const Distributor = require('../models/Distributer');
const jwt = require('jsonwebtoken');
// register
router.post('/register', async (req, res) =>{
try{
const { name, email, phone, password } = req.body;
if(!name || !email || !password) return res.status(400).json({ message:
'Missing fields' });
const existing = await Distributor.findOne({ email });
if (existing) return res.status(400).json({ message: 'Email already exists' });

const d = new Distributor({ name, email, phone, password });
await d.save();
res.status(201).json({ id: d._id, name: d.name, email: d.email });
}catch(err){ res.status(500).json({ message: err.message }); }
});
// login
router.post('/login', async (req, res) =>{
try{
const { email, password } = req.body;
const d = await Distributor.findOne({ email });
if(!d) return res.status(400).json({ message: 'Invalid credentials' });
const ok = await d.comparePassword(password);
if(!ok) return res.status(400).json({ message: 'Invalid credentials' });
const token = jwt.sign({ id: d._id, email: d.email },
process.env.JWT_SECRET || 'secretkey', { expiresIn: '7d' });
res.json({ token, distributor: { id: d._id, name: d.name, email:
d.email } });
}catch(err){ res.status(500).json({ message: err.message }); }
});
module.exports = router;