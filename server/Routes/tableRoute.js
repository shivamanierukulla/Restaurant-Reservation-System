import exp from "express";
import expressAsyncHandler from "express-async-handler";
import Table from "../schemas/TableSchema.js";
import Reserv from "../schemas/ResrevationSchema.js";
import verifyToken from "../middleware/verifyToken.js";
import isAdmin from "../middleware/isAdmin.js";

const tableApi = exp.Router();

// Correct slot definitions per assignment spec (1h50m + 10m cleaning gap)
const SLOTS = [
  "10:00 AM - 11:50 AM",
  "12:00 PM - 1:50 PM",
  "2:00 PM - 3:50 PM",
  "4:00 PM - 5:50 PM",
  "6:00 PM - 7:50 PM",
  "8:00 PM - 9:50 PM",
];

// ─────────────────────────────────────────────
// PUBLIC — Get slot definitions (for frontend)
// ─────────────────────────────────────────────
tableApi.get("/slots", (req, res) => {
  res.status(200).json({ slots: SLOTS });
});

// ─────────────────────────────────────────────
// CUSTOMER — Check table availability
// GET /table-api/tables/availability?date=YYYY-MM-DD&guests=N
// ─────────────────────────────────────────────
tableApi.get(
  "/tables/availability",
  verifyToken,
  expressAsyncHandler(async (req, res) => {
    const dateStr = req.query.date;
    const guests = Number(req.query.guests);

    if (!dateStr || isNaN(guests) || guests < 1) {
      return res.status(400).json({ message: "Valid date and guests count are required" });
    }

    const reqDate = new Date(dateStr);
    reqDate.setHours(0, 0, 0, 0);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const maxDate = new Date();
    maxDate.setHours(0, 0, 0, 0);
    maxDate.setDate(todayStart.getDate() + 3);

    if (reqDate < todayStart || reqDate > maxDate) {
      return res.status(400).json({ message: "Reservations are allowed only within the next 4 days." });
    }

    // All tables whose capacity can fit the party
    const tables = await Table.find({ capacity: { $gte: guests } }).sort({ tableNumber: 1 });

    // All active reservations on that date
    const reservations = await Reserv.find({
      reservationDate: new Date(dateStr),
      status: "reserved",
    }).select("table slot");

    // Build a set: tableId -> [reserved slots]
    const reservedMap = {};
    reservations.forEach((r) => {
      const id = r.table.toString();
      if (!reservedMap[id]) reservedMap[id] = [];
      reservedMap[id].push(r.slot);
    });

    const result = tables.map((table) => {
      const reservedSlots = reservedMap[table._id.toString()] || [];
      const slotsWithStatus = SLOTS.map((slot) => ({
        slot,
        available: !reservedSlots.includes(slot),
      }));

      return {
        tableId: table._id,
        tableNumber: table.tableNumber,
        capacity: table.capacity,
        slots: slotsWithStatus,
      };
    });

    res.status(200).json({ date: req.query.date, guests, tables: result });
  })
);

// ─────────────────────────────────────────────
// ADMIN — Get all tables
// ─────────────────────────────────────────────
tableApi.get(
  "/tables",
  verifyToken,
  isAdmin,
  expressAsyncHandler(async (req, res) => {
    const tables = await Table.find().sort({ tableNumber: 1 });
    res.status(200).json({ tables });
  })
);

// ─────────────────────────────────────────────
// ADMIN — Add a new table
// ─────────────────────────────────────────────
tableApi.post(
  "/tables",
  verifyToken,
  isAdmin,
  expressAsyncHandler(async (req, res) => {
    const { tableNumber, capacity } = req.body;

    if (!tableNumber || !capacity) {
      return res.status(400).json({ message: "tableNumber and capacity are required" });
    }

    const existing = await Table.findOne({ tableNumber });
    if (existing) {
      return res.status(409).json({ message: "Table number already exists" });
    }

    const table = await Table.create({ tableNumber, capacity });
    res.status(201).json({ message: "Table added successfully", table });
  })
);

// ─────────────────────────────────────────────
// ADMIN — Update a table
// ─────────────────────────────────────────────
tableApi.put(
  "/tables/:id",
  verifyToken,
  isAdmin,
  expressAsyncHandler(async (req, res) => {
    const { tableNumber, capacity } = req.body;

    const table = await Table.findByIdAndUpdate(
      req.params.id,
      { tableNumber, capacity },
      { new: true, runValidators: true }
    );

    if (!table) return res.status(404).json({ message: "Table not found" });

    res.status(200).json({ message: "Table updated successfully", table });
  })
);

// ─────────────────────────────────────────────
// ADMIN — Delete a table
// ─────────────────────────────────────────────
tableApi.delete(
  "/tables/:id",
  verifyToken,
  isAdmin,
  expressAsyncHandler(async (req, res) => {
    const table = await Table.findByIdAndDelete(req.params.id);
    if (!table) return res.status(404).json({ message: "Table not found" });

    res.status(200).json({ message: "Table deleted successfully" });
  })
);

export default tableApi;