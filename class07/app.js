let express = require("express")
let mongoose = require("mongoose")
let bcryptjs = require("bcryptjs")
let jwt = require("jsonwebtoken")
let User = require('./db/db.js')
let app = express()
app.use(express.json())

mongoose.connect("mongodb://127.0.0.1:27017/db").then(() => {
   console.log("db connected")
})

// Middleware - Auth check
let auth = (req, res, next) => {
   let token = req.headers.authorization
   if (!token) {
      return res.status(401).json({ msg: "No token, access denied" })
   }
   try {
      let decoded = jwt.verify(token, "secret")
      req.user = decoded
      next()
   } catch (err) {
      return res.status(401).json({ msg: "Invalid token" })
   }
}

// Middleware - Admin check
let adminAuth = (req, res, next) => {
   if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: "Access denied, admin only" })
   }
   next()
}

// Public - SignUp
app.post("/signUp", async (req, res) => {
   let { name, email, password, role } = req.body
   let findData = await User.findOne({ email })

   if (findData) {
      return res.send("user already registered")
   } else {
      let hashedPassword = await bcryptjs.hash(password, 10)
      let UserInfo = new User({
         name, email,
         password: hashedPassword,
         role: role || 'user'
      })
      await UserInfo.save()
      res.send("SignUp Done")
   }
})

// Public - Login
app.post('/login', async (req, res) => {
   let { email, password } = req.body

   let findData = await User.findOne({ email })
   if (!findData) {
      return res.status(404).json({ msg: "User not found" })
   }

   let validP = await bcryptjs.compare(password, findData.password)
   if (!validP) {
      return res.status(401).json({ msg: "Login failed, wrong password" })
   }

   let token = jwt.sign({ email: findData.email, role: findData.role }, "secret")
   console.log(token, "Token generated")

   res.json({ msg: "Login successful", token })
})

// Protected - Get Profile (need token)
app.get('/profile', auth, async (req, res) => {
   let userData = await User.findOne({ email: req.user.email })
   if (!userData) {
      return res.status(404).json({ msg: "User not found" })
   }
   res.json({ name: userData.name, email: userData.email, role: userData.role })
})

// Protected - Get All Users (admin only)
app.get('/users', auth, adminAuth, async (req, res) => {
   let allUsers = await User.find({})
   res.json({ msg: "All users", data: allUsers })
})

// Protected - Delete User (admin only)
app.delete('/user/:id', auth, adminAuth, async (req, res) => {
   let { id } = req.params
   await User.findByIdAndDelete(id)
   res.json({ msg: "User deleted" })
})

app.listen(3000, () => {
   console.log("server running on 3000")
})
