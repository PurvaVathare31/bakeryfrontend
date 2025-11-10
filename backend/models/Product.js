const mongoose = require('mongoose');
const ProductSchema = new mongoose.Schema({
name: { type: String, required: true },
weight: String,
counterRate: String,
mrp: String,
category: String,
description: String,
createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Product', ProductSchema);