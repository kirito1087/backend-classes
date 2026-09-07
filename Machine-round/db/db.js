let mongoose = require('mongoose')

// ─── User Schema (same as class07) ───
let userSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    role: { type: String, default: 'user' }
})

let User = mongoose.model("user", userSchema)

// ─── Order Schema (Task 4) ───
let orderSchema = new mongoose.Schema({
    productName: { type: String, required: true },
    amount: { type: Number, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true }
})

let Order = mongoose.model("order", orderSchema)

module.exports = { User, Order }
