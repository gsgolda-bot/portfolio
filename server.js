require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

let connection;

function connectDB() {
  if (!connection) {
    connection = mongoose.connect(process.env.MONGO_URI)
      .catch(err => {
        connection = null;
        throw err;
      });
  }
  return connection;
}

const Project = mongoose.models.Project || mongoose.model("Project", new mongoose.Schema({
  title: String,
  type: String,
  description: String,
  techStack: String,
  githubLink: String,
  liveLink: String,
  order: { type: Number, default: 0 }
}));

const Message = mongoose.models.Message || mongoose.model("Message", new mongoose.Schema({
  name: String,
  email: String,
  message: String,
  createdAt: { type: Date, default: Date.now }
}));

app.get("/api/projects", async (req, res) => {
  try {
    await connectDB();
    res.json(await Project.find().sort({ order: 1 }));
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/contact", async (req, res) => {
  const { name, email, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({ error: "All fields required" });
  }

  if (!/^\S+@\S+\.\S+$/.test(String(email))) {
    return res.status(400).json({ error: "Invalid email" });
  }

  try {
    await connectDB();

    await Message.create({
      name: String(name).slice(0, 100),
      email: String(email).slice(0, 150),
      message: String(message).slice(0, 1500)
    });
    try {
    if (process.env.SHEET_URL) {
    await fetch(process.env.SHEET_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: String(name).slice(0, 100),
        email: String(email).slice(0, 150),
        message: String(message).slice(0, 1500)
      })
    });
  }
  } catch (err) {
  console.error("Sheet error:", err.message);
  }
    res.json({ ok: true });
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = app;

if (require.main === module) {
  const PORT = process.env.PORT || 3000;

  connectDB()
    .then(() => console.log("MongoDB connected"))
    .catch(e => console.log("DB error:", e.message));

  app.listen(PORT, () => {
    console.log(`Running at http://localhost:${PORT}`);
  });
}
