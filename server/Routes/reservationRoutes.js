import exp from "express";
import expressAsyncHandler from "express-async-handler";
import Reserv from "../schemas/ResrevationSchema.js";
import Table from "../schemas/TableSchema.js";
import verifyToken from "../middleware/verifyToken.js";
import isAdmin from "../middleware/isAdmin.js";

const resApi = exp.Router();

// ─────────────────────────────────────────────
// ADMIN — Dashboard stats
// GET /res-api/reservations/stats
// ─────────────────────────────────────────────
resApi.get(
  "/reservations/stats",
  verifyToken,
  isAdmin,
  expressAsyncHandler(async (req, res) => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const [total, todayCount, totalTables, reservedTablesToday] = await Promise.all([
      Reserv.countDocuments({ status: "reserved" }),
      Reserv.countDocuments({
        reservationDate: { $gte: todayStart, $lte: todayEnd },
        status: "reserved",
      }),
      Table.countDocuments(),
      Reserv.distinct("table", {
        reservationDate: { $gte: todayStart, $lte: todayEnd },
        status: "reserved",
      }),
    ]);

    res.status(200).json({
      stats: {
        totalActiveReservations: total,
        todayReservations: todayCount,
        totalTables,
        reservedTablesToday: reservedTablesToday.length,
        availableTablesToday: totalTables - reservedTablesToday.length,
      },
    });
  })
);

// ─────────────────────────────────────────────
// ADMIN — Get all reservations (with populate + optional date filter)
// GET /res-api/reservations?date=YYYY-MM-DD
// ─────────────────────────────────────────────
resApi.get(
  "/reservations",
  verifyToken,
  isAdmin,
  expressAsyncHandler(async (req, res) => {
    const filter = {};

    if (req.query.date) {
      const day = new Date(req.query.date);
      const nextDay = new Date(req.query.date);
      nextDay.setDate(nextDay.getDate() + 1);
      filter.reservationDate = { $gte: day, $lt: nextDay };
    }

    const reservations = await Reserv.find(filter)
      .populate("user", "username email")
      .populate("table", "tableNumber capacity")
      .sort({ reservationDate: -1, createdAt: -1 });

    res.status(200).json({ reservations });
  })
);

// ─────────────────────────────────────────────
// CUSTOMER — View own reservations
// GET /res-api/reservations/my
// ─────────────────────────────────────────────
resApi.get(
  "/reservations/my",
  verifyToken,
  expressAsyncHandler(async (req, res) => {
    const reservations = await Reserv.find({ user: req.user.id })
      .populate("table", "tableNumber capacity")
      .sort({ reservationDate: -1, createdAt: -1 });

    res.status(200).json({ reservations });
  })
);

// ─────────────────────────────────────────────
// CUSTOMER — Create a reservation
// POST /res-api/table/reserve
// Body: { tableId, guests, slot, date }
// ─────────────────────────────────────────────
resApi.post(
  "/table/reserve",
  verifyToken,
  expressAsyncHandler(async (req, res) => {
    const { tableId, guests, slot, date } = req.body;

    if (!tableId || !guests || !slot || !date) {
      return res.status(400).json({ message: "tableId, guests, slot, and date are required" });
    }

    const reqDate = new Date(date);
    reqDate.setHours(0, 0, 0, 0);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const maxDate = new Date();
    maxDate.setHours(0, 0, 0, 0);
    maxDate.setDate(todayStart.getDate() + 3);

    if (reqDate < todayStart || reqDate > maxDate) {
      return res.status(400).json({ message: "Reservations are allowed only within the next 4 days." });
    }

    const table = await Table.findOne({
      _id: tableId,
      capacity: { $gte: guests },
    });

    if (!table) {
      return res.status(404).json({ message: "Table not found or insufficient capacity" });
    }

    const existingReservation = await Reserv.findOne({
      table: table._id,
      reservationDate: new Date(date),
      slot,
      status: "reserved",
    });

    if (existingReservation) {
      return res.status(409).json({ message: "This slot is already reserved for that table" });
    }

    const reservation = await Reserv.create({
      user: req.user.id,
      table: table._id,
      reservationDate: new Date(date),
      slot,
      guests,
      status: "reserved",
    });

    const populated = await reservation.populate("table", "tableNumber capacity");

    res.status(201).json({ message: "Table reserved successfully!", reservation: populated });
  })
);

// ─────────────────────────────────────────────
// CUSTOMER — Cancel own reservation
// PATCH /res-api/reservations/:id/cancel
// ─────────────────────────────────────────────
resApi.patch(
  "/reservations/:id/cancel",
  verifyToken,
  expressAsyncHandler(async (req, res) => {
    const reservation = await Reserv.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found" });
    }

    if (reservation.status !== "reserved") {
      return res.status(400).json({ message: `Cannot cancel a reservation that is already ${reservation.status}` });
    }

    reservation.status = "cancelled";
    await reservation.save();

    res.status(200).json({ message: "Reservation cancelled successfully", reservation });
  })
);

// ─────────────────────────────────────────────
// ADMIN — Update reservation status
// PATCH /res-api/reservations/:id/status
// Body: { status: "reserved" | "cancelled" | "completed" }
// ─────────────────────────────────────────────
resApi.patch(
  "/reservations/:id/status",
  verifyToken,
  isAdmin,
  expressAsyncHandler(async (req, res) => {
    const { status } = req.body;
    const validStatuses = ["reserved", "cancelled", "completed"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const reservation = await Reserv.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate("user", "username email")
      .populate("table", "tableNumber capacity");

    if (!reservation) return res.status(404).json({ message: "Reservation not found" });

    res.status(200).json({ message: "Reservation status updated", reservation });
  })
);

export default resApi;