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

// ═══════════════════════════════════════════════
//  MIDDLEWARE (reused from class07)
// ═══════════════════════════════════════════════

// Auth Middleware - verify JWT
let auth = (req, res, next) => {
   let token = req.headers.authorization
   if (!token) {
      return res.status(401).json({ msg: "No token, access denied" })
   }
   try {
      let decoded = jwt.verify(token, "secret")
      req.user = decoded   // { userId, email, role }
      next()
   } catch (err) {
      return res.status(401).json({ msg: "Invalid token" })
   }
}

// Admin Middleware - role check
let adminAuth = (req, res, next) => {
   if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: "Access denied, admin only" })
   }
   next()
}

// ═══════════════════════════════════════════════
//  EXISTING AUTH ROUTES (Signup + Login)
// ═══════════════════════════════════════════════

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
// ✅ Updated: JWT now includes userId (needed for Tasks 1-4)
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

   // ✅ Include userId in token so req.user.userId is available everywhere
   let token = jwt.sign(
      { userId: findData._id, email: findData.email, role: findData.role },
      "secret"
   )

   res.json({ msg: "Login successful", token })
})

// ═══════════════════════════════════════════════
//  TASK 1 — My Profile API (GET /me)
// ═══════════════════════════════════════════════
// • Uses req.user.userId from JWT — no body/query needed
// • Returns name, email, role — never returns password
// • Protected by auth middleware

app.get('/me', auth, async (req, res) => {
   let userData = await User.findById(req.user.userId).select('-password')
   if (!userData) {
      return res.status(404).json({ msg: "User not found" })
   }
   res.json({ name: userData.name, email: userData.email, role: userData.role })
})

// ═══════════════════════════════════════════════
//  TASK 2 — Update Only Your Own Profile (PUT /me)
// ═══════════════════════════════════════════════
// • Only allows updating "name"
// • Ignores any role/email/password fields sent by client
// • Returns updated user without password

app.put('/me', auth, async (req, res) => {
   let { name } = req.body   // Only extract name — ignore everything else

   if (!name) {
      return res.status(400).json({ msg: "Name is required" })
   }

   let updatedUser = await User.findByIdAndUpdate(
      req.user.userId,
      { name },              // Only update name field
      { new: true }          // Return updated document
   ).select('-password')     // Never return password

   if (!updatedUser) {
      return res.status(404).json({ msg: "User not found" })
   }

   res.json({ msg: "Profile updated", user: updatedUser })
})

// ═══════════════════════════════════════════════
//  TASK 3 — Admin: Change Another User's Role (PATCH /users/:id/role)
// ═══════════════════════════════════════════════
// • Only admin can access (auth + adminAuth)
// • Target user ID from URL params
// • Only allows role values: "user" or "admin"
// • Handles invalid/non-existing user IDs

app.patch('/users/:id/role', auth, adminAuth, async (req, res) => {
   let { id } = req.params
   let { role } = req.body

   // Validate role value
   if (!role || !['user', 'admin'].includes(role)) {
      return res.status(400).json({ msg: "Role must be 'user' or 'admin'" })
   }

   // Validate MongoDB ObjectId
   if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ msg: "Invalid user ID" })
   }

   let targetUser = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
   ).select('-password')

   if (!targetUser) {
      return res.status(404).json({ msg: "User not found" })
   }

   res.json({ msg: `Role updated to '${role}'`, user: targetUser })
})

// ═══════════════════════════════════════════════
//  TASK 4 — My Orders / Data Ownership
// ═══════════════════════════════════════════════

// POST /orders — Create order for the logged-in user
// • userId always comes from JWT, never from request body
// • Even if body contains {"userId":"someoneElse"}, we override it
app.post('/orders', auth, async (req, res) => {
   let { productName, amount } = req.body

   if (!productName || !amount) {
      return res.status(400).json({ msg: "productName and amount are required" })
   }

   let newOrder = new Order({
      productName,
      amount,
      userId: req.user.userId   // ✅ Always from JWT, never from body
   })

   await newOrder.save()
   res.status(201).json({ msg: "Order created", order: newOrder })
})

// GET /my-orders — Get only the logged-in user's orders
// • Filters by req.user.userId so User A never sees User B's orders
app.get('/my-orders', auth, async (req, res) => {
   let orders = await Order.find({ userId: req.user.userId })
   res.json({ msg: "Your orders", data: orders })
})

// ═══════════════════════════════════════════════
//  TASK 5 — Debug the Broken API
// ═══════════════════════════════════════════════
//
// ── ORIGINAL BUGGY CODE ──────────────────────────
//
//   app.get('/users/:id', auth, async (req,res) => {
//      let user = await User.findById(req.params.id);
//      res.json(user);
//   });
//
//   app.put('/role', auth, async (req,res) => {
//      let {role} = req.body;
//      req.user.role = role;
//      res.send('updated');
//   });
//
//   app.get('/my-orders', auth, async (req,res) => {
//      let orders = await Order.find();
//      res.json(orders);
//   });
//
// ── BUGS FOUND & EXPLAINED ──────────────────────
//
// BUG 1: Password leak — User.findById() returns ALL fields including password.
//   FIX: Use .select('-password') to exclude the password field.
//
// BUG 2: No null check — If user ID doesn't exist, findById returns null → crash/empty response.
//   FIX: Add a check for null and return 404.
//
// BUG 3: No authorization — Any logged-in user can view any other user's data.
//   FIX: Add adminAuth middleware OR restrict to own profile only.
//
// BUG 4: Role not saved to DB — req.user.role = role only changes the in-memory JWT object,
//         it never calls User.findByIdAndUpdate() so the DB is never updated.
//   FIX: Use User.findByIdAndUpdate() to persist the change.
//
// BUG 5: No admin check on role change — Any user can change roles, not just admins.
//   FIX: Add adminAuth middleware to restrict role changes to admins only.
//
// BUG 6: No role validation — Client can set role to anything (e.g. "superadmin", "hacker").
//   FIX: Validate that role is either 'user' or 'admin'.
//
// BUG 7: Order data leak — Order.find() returns ALL orders from ALL users (no filter).
//   FIX: Filter by userId: Order.find({ userId: req.user.userId })
//

// ── FIXED VERSIONS ──

// FIXED: Get user by ID (admin only, no password leak, null check)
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

// FIXED: Update role (admin only, saves to DB, validates role)
app.put('/role/:id', auth, adminAuth, async (req, res) => {
   let { role } = req.body

   if (!role || !['user', 'admin'].includes(role)) {
      return res.status(400).json({ msg: "Role must be 'user' or 'admin'" })
   }

   if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ msg: "Invalid user ID" })
   }

   let updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
   ).select('-password')

   if (!updatedUser) {
      return res.status(404).json({ msg: "User not found" })
   }

   res.json({ msg: "Role updated", user: updatedUser })
})

// NOTE: The fixed /my-orders is already implemented above in Task 4
// with proper userId filtering: Order.find({ userId: req.user.userId })

// ═══════════════════════════════════════════════

app.listen(3000, () => {
   console.log("Machine Round server running on port 3000")
})
