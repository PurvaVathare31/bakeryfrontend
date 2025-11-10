const jwt = require('jsonwebtoken');
const Distributor = require('../models/Distributor');
module.exports = async function(req, res, next){
const authHeader = req.headers.authorization;
if(!authHeader || !authHeader.startsWith('Bearer ')) return
res.status(401).json({ message: 'Unauthorized' });
const token = authHeader.split(' ')[1];
try{
const payload = jwt.verify(token, process.env.JWT_SECRET || 'secretkey');
const dist = await Distributor.findById(payload.id).select('-password');
if(!dist) return res.status(401).json({ message: 'Unauthorized' });
req.distributor = dist;
next();
}catch(err){ return res.status(401).json({ message: 'Invalid token' }); }
};
