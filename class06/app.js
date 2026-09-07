// let express = require("express")
// let mongoose = require("mongoose")
// let bcryptjs = require("bcryptjs")
// let app = express()
// let jwt = require("jsonwebtoken")
// let User = require('./db/db.js')
// app.use(express.json())

// mongoose.connect("mongodb://127.0.0.1:27017/db").then(() => {
//    console.log("db")
// })

// app.post("/signUp", async(req,res)=>{
//    let {name,email,passWord,role} = req.body
//   let findData=   await User.findOne({email})
//   console.log(findData,"Hello");
  
//   if(findData){
//    return res.send("user already registered")
//   }else{
//      let updateddP=   await bcryptjs.hash(passWord,10)
//      console.log(updateddP,"dekhoooooo");
     
//  let UserInfo=  new User({
//       name,email,
//       passWord:updateddP,
//       role:role||'user'
//    })
//       await UserInfo.save()
//       res.send("Done")
//   }
// })

// // app.post('/', async (req, res) => {
// //    let { name, email, passWord } = req.body
// //    let UserData = new User({
// //       name,
// //       email,
// //       passWord
// //    })
// //    await UserData.save()
// //    res.send("doneeee")
// // })

// app.post('/login', async(req, res)=>{
//     let {email,passWord} = req.body

// let findData = await User.findOne({email})
// console.log(findData, "Data received");

// let validP = await bcryptjs.compare(passWord, findData.passWord)

// if(!validP){
//     return res.send("Login failed")
// }

// let token = jwt.sign({email:findData.email, role:findData.role}, "secret")
// console.log(token, "Token generated");



// res.send("Logined successfully");
// })



// app.listen(3000, () => {
//    console.log("server")
// })