const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

mongoose.set("strictQuery", true);

const DB = "billionairesDB";
mongoose.connect(`mongodb://127.0.0.1:27017/${DB}`, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log(`Connected to MongoDB (${DB})`);
  seedIfEmpty();
})
.catch(err => console.error("Mongo connection error:", err.message));

const BillionaireSchema = new mongoose.Schema({
  name: String,
  age: Number,
  country: String,
  net_worth_usd: Number,
  source_of_wealth: [String],
  industry: [String],
  primary_company: String,
  shares_percent_in_primary: Number,
  last_known_date: String
});

const Billionaire = mongoose.model("Billionaire", BillionaireSchema);

const initialData = [
  {
    _id: new mongoose.Types.ObjectId("000000000000000000000001"),
    name: "Elon Musk",
    age: 53,
    country: "United States",
    net_worth_usd: 220000000000,
    source_of_wealth: ["Tesla", "SpaceX", "xAI"],
    industry: ["Automotive", "Aerospace", "Technology"],
    primary_company: "Tesla, Inc.",
    shares_percent_in_primary: 14.0,
    last_known_date: "2025-09-14T10:57:48.314483Z"
  },
  {
    _id: new mongoose.Types.ObjectId("000000000000000000000002"),
    name: "Bernard Arnault",
    age: 76,
    country: "France",
    net_worth_usd: 180000000000,
    source_of_wealth: ["LVMH"],
    industry: ["Luxury Retail"],
    primary_company: "LVMH",
    shares_percent_in_primary: 47.0,
    last_known_date: "2025-09-14T10:57:48.314483Z"
  },
  {
    _id: new mongoose.Types.ObjectId("000000000000000000000003"),
    name: "Jeff Bezos",
    age: 61,
    country: "United States",
    net_worth_usd: 150000000000,
    source_of_wealth: ["Amazon", "Blue Origin"],
    industry: ["E-commerce", "Aerospace"],
    primary_company: "Amazon.com, Inc.",
    shares_percent_in_primary: 9.0,
    last_known_date: "2025-09-14T10:57:48.314483Z"
  },
  {
    _id: new mongoose.Types.ObjectId("000000000000000000000004"),
    name: "Gautam Adani",
    age: 62,
    country: "India",
    net_worth_usd: 135000000000,
    source_of_wealth: ["Adani Group"],
    industry: ["Infrastructure", "Energy"],
    primary_company: "Adani Group",
    shares_percent_in_primary: 58.0,
    last_known_date: "2025-09-14T10:57:48.314483Z"
  },
  {
    _id: new mongoose.Types.ObjectId("000000000000000000000005"),
    name: "Warren Buffett",
    age: 94,
    country: "United States",
    net_worth_usd: 120000000000,
    source_of_wealth: ["Berkshire Hathaway"],
    industry: ["Investment", "Conglomerate"],
    primary_company: "Berkshire Hathaway",
    shares_percent_in_primary: 16.0,
    last_known_date: "2025-09-14T10:57:48.314483Z"
  }
];

async function seedIfEmpty() {
  const count = await Billionaire.countDocuments();
  if (count === 0) {
    await Billionaire.insertMany(initialData);
    console.log("Initial billionaires inserted");
  }
}

const BASE = "/billionaires";

// CRUD endpoints
app.get(BASE, async (req, res) => {
  res.json(await Billionaire.find());
});

app.get(`${BASE}/:id`, async (req, res) => {
  try {
    const one = await Billionaire.findById(req.params.id);
    if (!one) return res.status(404).json({ error: "Not found" });
    res.json(one);
  } catch {
    res.status(400).json({ error: "Invalid id" });
  }
});

app.post(BASE, async (req, res) => {
  try {
    const newEntry = await Billionaire.create(req.body);
    res.status(201).json(newEntry);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch(`${BASE}/:id`, async (req, res) => {
  try {
    const upd = await Billionaire.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!upd) return res.status(404).json({ error: "Not found" });
    res.json(upd);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete(`${BASE}/:id`, async (req, res) => {
  try {
    const del = await Billionaire.findByIdAndDelete(req.params.id);
    if (!del) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Billionaires API running on port ${PORT}`));
