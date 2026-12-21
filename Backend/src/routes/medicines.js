const router = require("express").Router();
const Medicine = require("../models/Medicine");
const { requireAuth, requireRole } = require("../middleware/auth");
const { isId } = require("../utils/ids");
const SAMPLE = require("../data/sampleMedicines");

router.use(requireAuth);

const LOW_STOCK = 10;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const statusOf = (stock) => (stock <= 0 ? "out_of_stock" : stock <= LOW_STOCK ? "low_stock" : "in_stock");

// Patients only see availability; doctors also see exact stock counts
const present = (m, role) => ({
  _id: m._id,
  name: m.name,
  genericName: m.genericName,
  category: m.category,
  requiresPrescription: m.requiresPrescription,
  status: statusOf(m.stock),
  ...(role === "doctor" ? { stock: m.stock } : {}),
});

function parseBody(body = {}) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name || name.length > 100) return { error: "Medicine name is required (max 100 characters)" };

  const stock = Number(body.stock);
  if (!Number.isInteger(stock) || stock < 0 || stock > 100000) {
    return { error: "Stock must be a whole number of 0 or more" };
  }
  const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  return {
    data: {
      name,
      genericName: str(body.genericName, 100),
      category: str(body.category, 60),
      stock,
      requiresPrescription: body.requiresPrescription === true,
    },
  };
}

// Search: /api/medicines?q=para  (matches name, generic name or category)
router.get("/", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 60) : "";
  const filter = q
    ? { $or: ["name", "genericName", "category"].map((f) => ({ [f]: { $regex: escapeRegex(q), $options: "i" } })) }
    : {};
  const items = await Medicine.find(filter).sort({ name: 1 }).limit(100);
  res.json(items.map((m) => present(m, req.user.role)));
});

// Doctor: load starter medicines (skips ones that already exist, never overwrites stock)
router.post("/sample", requireRole("doctor"), async (_req, res) => {
  const result = await Medicine.bulkWrite(
    SAMPLE.map((m) => ({
      updateOne: {
        filter: { nameKey: m.name.toLowerCase() },
        update: { $setOnInsert: { ...m, nameKey: m.name.toLowerCase() } },
        upsert: true,
      },
    }))
  );
  res.status(201).json({ added: result.upsertedCount });
});

router.post("/", requireRole("doctor"), async (req, res) => {
  const { data, error } = parseBody(req.body);
  if (error) return res.status(400).json({ message: error });
  if (await Medicine.exists({ nameKey: data.name.toLowerCase() })) {
    return res.status(409).json({ message: "A medicine with that name already exists" });
  }
  const created = await Medicine.create(data);
  res.status(201).json(present(created, "doctor"));
});

router.put("/:id", requireRole("doctor"), async (req, res) => {
  if (!isId(req.params.id)) return res.status(400).json({ message: "Invalid id" });
  const { data, error } = parseBody(req.body);
  if (error) return res.status(400).json({ message: error });

  const med = await Medicine.findById(req.params.id);
  if (!med) return res.status(404).json({ message: "Medicine not found" });

  const dup = await Medicine.exists({ nameKey: data.name.toLowerCase(), _id: { $ne: med._id } });
  if (dup) return res.status(409).json({ message: "A medicine with that name already exists" });

  med.set(data);
  await med.save();
  res.json(present(med, "doctor"));
});

router.delete("/:id", requireRole("doctor"), async (req, res) => {
  if (!isId(req.params.id)) return res.status(400).json({ message: "Invalid id" });
  const deleted = await Medicine.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: "Medicine not found" });
  res.json({ message: "Medicine deleted" });
});

module.exports = router;
