import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },

  table: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "table",
    required: true,
  },

  reservationDate: {
    type: Date,
    required: true,
  },

  slot: {
    type: String,
    required: true,
    enum: [
      "10:00 AM - 11:50 AM",
      "12:00 PM - 1:50 PM",
      "2:00 PM - 3:50 PM",
      "4:00 PM - 5:50 PM",
      "6:00 PM - 7:50 PM",
      "8:00 PM - 9:50 PM",
    ],
  },

  guests: {
    type: Number,
    required: true,
    min: 1,
  },

  status: {
    type: String,
    enum: ["reserved", "cancelled", "completed"],
    default: "reserved",
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Reserv = mongoose.model("reservation", reservationSchema);

export default Reserv;