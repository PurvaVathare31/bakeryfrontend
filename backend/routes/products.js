const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
// GET all
router.get('/', async (req, res) =>{
try{ const prods = await Product.find().sort({ createdAt: -1 });
res.json(prods); }
catch(err){ res.status(500).json({ message: err.message }); }
});
// create (admin) - for quick testing
router.post('/', async (req, res) =>{
try{ const p = new Product(req.body); await p.save();
res.status(201).json(p); }
catch(err){ res.status(400).json({ message: err.message }); }
});
module.exports = router;
