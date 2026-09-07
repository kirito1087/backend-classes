let mongoose = require('mongoose')
   
let userSchema =  new mongoose.Schema({
    name:String,
    email:String,
    password:String,
    role:{type:String, default:'user'}

})

let User= mongoose.model("user",userSchema)

let orderSchema = new mongoose.Schema({
    productName:String,
    amount:Number,
    userId:{ type: mongoose.Schema.Types.ObjectId, ref:'user' }
})

let Order = mongoose.model("order", orderSchema)

module.exports = { User, Order }
