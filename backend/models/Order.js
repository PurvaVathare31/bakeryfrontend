const mongoose = require('mongoose');
const OrderItemSchema = new mongoose.Schema({
productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
productName: String,
weight: String,
mrp: String,
quantity: Number
});
const OrderSchema = new mongoose.Schema({
distributor: { type: mongoose.Schema.Types.ObjectId, ref: 'Distributor' },
items: [OrderItemSchema],
status: { type: String, default: 'pending' },
createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Order', OrderSchema);
