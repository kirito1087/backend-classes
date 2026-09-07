let mongoose = require('mongoose')
   
let userSchema =  new mongoose.Schema({
    name:String,
    email:String,
    password:String,
    role:{type:String, default:'user'}

})

let User= mongoose.model("user",userSchema)
module.exports = User
