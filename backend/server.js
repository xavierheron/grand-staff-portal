require("dotenv").config()
const mongoose = require("mongoose")
const express = require("express")
const cors = require("cors")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")

const JWT_SECRET = process.env.JWT_SECRET

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err))

const app = express()
app.use(cors({
  origin: "https://grand-staff-portal.vercel.app",
  credentials: true
}))
app.use(express.json())

// ─── MODELS ───────────────────────────────────────────────

const scheduleSchema = new mongoose.Schema({
  employee: String,
  date: String,
  time: String
})
const Schedule = mongoose.model("Schedule", scheduleSchema)

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "employee"], default: "employee" },
  name: { type: String, default: "" },
})
const User = mongoose.model("User", userSchema)

const swapRequestSchema = new mongoose.Schema({
  requesterId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  requesterEmail: String,
  requesterName: String,
  targetEmail: String,
  targetName: String,
  requesterScheduleId: { type: mongoose.Schema.Types.ObjectId, ref: "Schedule" },
  targetScheduleId: { type: mongoose.Schema.Types.ObjectId, ref: "Schedule" },
  requesterShiftDate: String,
  requesterShiftTime: String,
  targetShiftDate: String,
  targetShiftTime: String,
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  createdAt: { type: Date, default: Date.now },
})

const SwapRequest = mongoose.model("SwapRequest", swapRequestSchema)

const otpSchema = new mongoose.Schema({
  email: { type: String, required: true },
  code: { type: String, required: true },
  expiresAt: { type: Date, required: true },
})
const OTP = mongoose.model("OTP", otpSchema)

const trustTokenSchema = new mongoose.Schema({
  email: { type: String, required: true },
  token: { type: String, required: true },
  expiresAt: { type: Date, required: true },
})
const TrustToken = mongoose.model("TrustToken", trustTokenSchema)

// ─── MIDDLEWARE ───────────────────────────────────────────

const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"]
  const token = authHeader && authHeader.split(" ")[1]

  if (!token) return res.status(401).json({ message: "No token provided" })

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ message: "Invalid or expired token" })
    req.user = decoded
    next()
  })
}

const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" })
  }
  next()
}

const blockDemo = (req, res, next) => {
  const demoEmails = ["demoadmin@grandstaffportal.com", "demostaff@grandstaffportal.com"]
  if (demoEmails.includes(req.user?.email) && ["POST", "PUT", "DELETE"].includes(req.method)) {
    return res.status(403).json({ success: false, message: "Demo accounts cannot make changes." })
  }
  next()
}

const nodemailer = require("nodemailer")

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // STARTTLS
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false
  }
})

const sendOTPEmail = async (email, code) => {
  await transporter.sendMail({
    from: `"Grand Staff Portal" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Your login verification code",
    html: `
      <div style="font-family: sans-serif; max-width: 400px; margin: 0 auto;">
        <h2 style="color: #111;">Grand Staff Portal</h2>
        <p>Your verification code is:</p>
        <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; 
                    color: #f59e0b; padding: 20px 0;">
          ${code}
        </div>
        <p style="color: #666; font-size: 14px;">
          This code expires in 10 minutes. Do not share it with anyone.
        </p>
      </div>
    `,
  })
}

// ─── ROUTES ───────────────────────────────────────────────

// TEST
app.get("/", (req, res) => {
  res.send("Backend is running")
})

// SEED USERS (run once)
app.post("/seed-users", async (req, res) => {
  await User.deleteMany({})

  const adminHash = await bcrypt.hash("1234", 10)
  const staffHash = await bcrypt.hash("1234", 10)

  await User.create({ email: "xohnyx999@gmail.com", password: adminHash, role: "admin", name: "Admin User" })
  await User.create({ email: "staff@hotel.com", password: staffHash, role: "employee", name: "Staff Member" })

  res.json({ success: true, message: "Users seeded" })
})

// LOGIN
app.post("/login", async (req, res) => {
  const { email, password } = req.body

  const user = await User.findOne({ email })
  if (!user) {
    return res.status(401).json({ success: false, message: "Invalid credentials" })
  }

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) {
    return res.status(401).json({ success: false, message: "Invalid credentials" })
  }

  // Skip OTP for demo account
  if (email === "demostaff@grandstaffportal.com" || email === "demoadmin@grandstaffportal.com") {
    const token = jwt.sign(
      { email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: "8h" }
    )
    return res.json({ success: true, token, user: { email: user.email, role: user.role, name: user.name } })
  }

  // Generate 6-digit OTP
  const code = Math.floor(100000 + Math.random() * 900000).toString()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

  // Delete any existing OTPs for this email
  await OTP.deleteMany({ email })

  // Save new OTP
  await OTP.create({ email, code, expiresAt })

  // Send email
  try {
    await sendOTPEmail(email, code)
  } catch (err) {
    console.error("Email send failed:", err)
    return res.status(500).json({ success: false, message: "Failed to send verification email" })
  }

  res.json({ success: true, requiresOTP: true, email })
})

// VERIFY OTP
app.post("/verify-otp", async (req, res) => {
  const { email, code } = req.body

  const otp = await OTP.findOne({ email })

  if (!otp) {
    return res.status(400).json({ success: false, message: "No verification code found. Please login again." })
  }

  if (new Date() > otp.expiresAt) {
    await OTP.deleteMany({ email })
    return res.status(400).json({ success: false, message: "Code has expired. Please login again." })
  }

  if (otp.code !== code) {
    return res.status(400).json({ success: false, message: "Incorrect code. Please try again." })
  }

  await OTP.deleteMany({ email })

  const user = await User.findOne({ email })
  const token = jwt.sign(
    { email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: "8h" }
  )

  res.json({
    success: true,
    token,
    user: { email: user.email, role: user.role, name: user.name },
  })
})

// GET ALL USERS (admin only)
app.get("/users", verifyToken, blockDemo, adminOnly, async (req, res) => {
  const users = await User.find({}, { password: 0 })
  res.json(users)
})

// CREATE EMPLOYEE (admin only)
app.post("/users", verifyToken, blockDemo, adminOnly, async (req, res) => {
  const { email, password, name } = req.body

  const exists = await User.findOne({ email })
  if (exists) {
    return res.status(400).json({ success: false, message: "Email already in use" })
  }

  const hashed = await bcrypt.hash(password, 10)
  const user = new User({ email, password: hashed, role: "employee", name })
  await user.save()

  res.json({ success: true, user: { email: user.email, name: user.name, role: user.role } })
})

// DELETE USER (admin only)
app.delete("/users/:id", verifyToken, blockDemo, adminOnly, async (req, res) => {
  await User.findByIdAndDelete(req.params.id)
  res.json({ success: true })
})

// ADD SCHEDULE (admin only)
app.post("/add-schedule", verifyToken, blockDemo, adminOnly, async (req, res) => {
  const { employee, date, time } = req.body
  const newSchedule = new Schedule({ employee, date, time })
  await newSchedule.save()
  res.json({ success: true })
})

// GET SCHEDULES (any authenticated user)
app.get("/schedules", verifyToken, blockDemo, async (req, res) => {
  const schedules = await Schedule.find()
  res.json(schedules)
})

// DELETE SCHEDULE (admin only)
app.delete("/schedules/:id", verifyToken, blockDemo, adminOnly, async (req, res) => {
  await Schedule.findByIdAndDelete(req.params.id)
  res.json({ success: true })
})

// EDIT SCHEDULE (admin only)
app.put("/schedules/:id", verifyToken, blockDemo, adminOnly, async (req, res) => {
  const { employee, date, time } = req.body
  await Schedule.findByIdAndUpdate(req.params.id, { employee, date, time })
  res.json({ success: true })
})

// CHANGE PASSWORD (authenticated user)
app.put("/users/change-password", verifyToken, blockDemo, async (req, res) => {
  const { currentPassword, newPassword } = req.body

  const user = await User.findOne({ email: req.user.email })
  if (!user) return res.status(404).json({ success: false, message: "User not found" })

  const valid = await bcrypt.compare(currentPassword, user.password)
  if (!valid) return res.status(401).json({ success: false, message: "Current password is incorrect" })

  user.password = await bcrypt.hash(newPassword, 10)
  await user.save()

  res.json({ success: true, message: "Password updated successfully" })
})

// CREATE SWAP REQUEST (employee)
app.post("/swap-requests", verifyToken, blockDemo, async (req, res) => {
  const { targetEmail, requesterScheduleId, targetScheduleId } = req.body

  const requesterSchedule = await Schedule.findById(requesterScheduleId)
  const targetSchedule = await Schedule.findById(targetScheduleId)
  const targetUser = await User.findOne({ email: targetEmail })
  const requesterUser = await User.findOne({ email: req.user.email })

  if (!requesterSchedule || !targetSchedule || !targetUser) {
    return res.status(404).json({ success: false, message: "Schedule or user not found" })
  }

  const existing = await SwapRequest.findOne({
    requesterScheduleId,
    status: "pending"
  })
  if (existing) {
    return res.status(400).json({ success: false, message: "A pending swap request already exists for this shift" })
  }

  const swap = new SwapRequest({
    requesterId: requesterUser._id,
    requesterEmail: req.user.email,
    requesterName: requesterUser.name,
    targetEmail,
    targetName: targetUser.name,
    requesterScheduleId,
    targetScheduleId,
    requesterShiftDate: requesterSchedule.date,
    requesterShiftTime: requesterSchedule.time,
    targetShiftDate: targetSchedule.date,
    targetShiftTime: targetSchedule.time,
  })

  await swap.save()
  res.json({ success: true })
})

// GET SWAP REQUESTS (admin sees all, employee sees their own)
app.get("/swap-requests", verifyToken, blockDemo, async (req, res) => {
  const query = req.user.role === "admin"
    ? {}
    : { $or: [{ requesterEmail: req.user.email }, { targetEmail: req.user.email }] }

  const swaps = await SwapRequest.find(query).sort({ createdAt: -1 })
  res.json(swaps)
})

// APPROVE OR REJECT SWAP (admin only)
app.put("/swap-requests/:id", verifyToken, blockDemo, adminOnly, async (req, res) => {
  const { status } = req.body
  const swap = await SwapRequest.findById(req.params.id)

  if (!swap) return res.status(404).json({ success: false, message: "Request not found" })

  if (status === "approved") {
    await Schedule.findByIdAndUpdate(swap.requesterScheduleId, {
      employee: swap.targetEmail,
    })
    await Schedule.findByIdAndUpdate(swap.targetScheduleId, {
      employee: swap.requesterEmail,
    })
  }

  swap.status = status
  await swap.save()
  res.json({ success: true })
})

// GET EMPLOYEE LIST (any authenticated user)
app.get("/employees", verifyToken, blockDemo, async (req, res) => {
  const employees = await User.find({ role: "employee" }, { name: 1, email: 1, _id: 0 })
  res.json(employees)
})

//TEMP TEST ROUTE
app.get("/test-email", async (req, res) => {
  try {
    await transporter.verify()
    res.json({ success: true, message: "Gmail connection successful" })
  } catch (err) {
    res.json({ success: false, error: err.message })
  }
})

// ─── START SERVER ─────────────────────────────────────────

app.listen(5000, () => {
  console.log("Server running on port 5000")
})