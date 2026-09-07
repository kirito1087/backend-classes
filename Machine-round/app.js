let express = require("express")
let mongoose = require("mongoose")
let bcryptjs = require("bcryptjs")
let jwt = require("jsonwebtoken")
let { User, Order } = require('./db/db.js')
let app = express()
app.use(express.json())

mongoose.connect("mongodb://127.0.0.1:27017/machineRoundDB").then(() => {
   console.log("db connected")
})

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

let adminAuth = (req, res, next) => {
   if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: "Access denied, admin only" })
   }
   next()
}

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

   let token = jwt.sign({ userId: findData._id, email: findData.email, role: findData.role }, "secret")
   console.log(token, "Token generated")

   res.json({ msg: "Login successful", token })
})

app.get('/me', auth, async (req, res) => {
   let userData = await User.findById(req.user.userId).select('-password')
   if (!userData) {
      return res.status(404).json({ msg: "User not found" })
   }
   res.json({ name: userData.name, email: userData.email, role: userData.role })
})

app.put('/me', auth, async (req, res) => {
   let { name } = req.body

   if (!name) {
      return res.status(400).json({ msg: "Name is required" })
   }

   let updatedUser = await User.findByIdAndUpdate(req.user.userId, { name }, { new: true }).select('-password')
   if (!updatedUser) {
      return res.status(404).json({ msg: "User not found" })
   }

   res.json({ msg: "Profile updated", user: updatedUser })
})

app.patch('/users/:id/role', auth, adminAuth, async (req, res) => {
   let { id } = req.params
   let { role } = req.body

   if (!role || !['user', 'admin'].includes(role)) {
      return res.status(400).json({ msg: "Role must be user or admin" })
   }

   if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ msg: "Invalid user ID" })
   }

   let targetUser = await User.findByIdAndUpdate(id, { role }, { new: true }).select('-password')
   if (!targetUser) {
      return res.status(404).json({ msg: "User not found" })
   }

   res.json({ msg: "Role updated", user: targetUser })
})

app.post('/orders', auth, async (req, res) => {
   let { productName, amount } = req.body

   if (!productName || !amount) {
      return res.status(400).json({ msg: "productName and amount are required" })
   }

   let newOrder = new Order({
      productName,
      amount,
      userId: req.user.userId
   })
   await newOrder.save()
   res.json({ msg: "Order created", order: newOrder })
})

app.get('/my-orders', auth, async (req, res) => {
   let orders = await Order.find({ userId: req.user.userId })
   res.json({ msg: "Your orders", data: orders })
})

app.get('/users/:id', auth, adminAuth, async (req, res) => {
   if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ msg: "Invalid user ID" })
   } 
   let user = await User.findById(req.params.id).select('-password')
   if (!user) {
      return res.status(404).json({ msg: "User not found" })
   }
   res.json(user)
})

app.put('/role/:id', auth, adminAuth, async (req, res) => {
   let { role } = req.body

   if (!role || !['user', 'admin'].includes(role)) {
      return res.status(400).json({ msg: "Role must be user or admin" })
   }

   if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ msg: "Invalid user ID" })
   }

   let updatedUser = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password')
   if (!updatedUser) {
      return res.status(404).json({ msg: "User not found" })
   }

   res.json({ msg: "Role updated", user: updatedUser })
})

app.listen(3000, () => {
   console.log("server running on 3000")
})
