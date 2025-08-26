const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config();
const mongoose = require("mongoose");
const bodyParser = require("body-parser");

app.use(cors());
app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/views/index.html");
});

const MONGO_URI = process.env.MONGO_URI;

mongoose
  .connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Schemas
const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
});

const exerciseSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  description: { type: String, required: true },
  duration: { type: Number, required: true },
  date: { type: Date, required: true },
});

const User = mongoose.model("User", userSchema);
const Exercise = mongoose.model("Exercise", exerciseSchema);

// Create new user
app.post("/api/users", async (req, res) => {
  const username = req.body.username;
  const user = new User({ username });
  await user.save();
  res.json({ username: user.username, _id: user._id });
});

// Get all users
app.get("/api/users", async (req, res) => {
  const users = await User.find({});
  res.json(users);
});

// Add exercise
app.post("/api/users/:_id/exercises", async (req, res) => {
  const userId = req.params._id;
  const user = await User.findById(userId);
  if (!user) return res.json({ error: "User not found" });

  const { description, duration, date } = req.body;
  const exerciseDate = date ? new Date(date) : new Date();

  const exercise = new Exercise({
    userId,
    description,
    duration: Number(duration),
    date: exerciseDate,
  });

  await exercise.save();

  res.json({
    _id: user._id,
    username: user.username,
    description: exercise.description,
    duration: exercise.duration,
    date: exercise.date.toDateString(),
  });
});

// Get exercise log
app.get("/api/users/:_id/logs", async (req, res) => {
  const userId = req.params._id;
  const user = await User.findById(userId);
  if (!user) return res.json({ error: "User not found" });

  let { from, to, limit } = req.query;
  let filter = { userId };
  if (from || to) filter.date = {};
  if (from) filter.date.$gte = new Date(from);
  if (to) filter.date.$lte = new Date(to);

  let exercises = await Exercise.find(filter).limit(Number(limit) || 0);

  const log = exercises.map((ex) => ({
    description: ex.description,
    duration: ex.duration,
    date: ex.date.toDateString(),
  }));

  res.json({
    _id: user._id,
    username: user.username,
    count: log.length,
    log,
  });
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log("Your app is listening on port " + listener.address().port);
});
