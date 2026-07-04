import mongoose from "mongoose";

const tableSchema=new mongoose.Schema({
  tableNumber: {
    type: Number,
    unique: true
  },
  capacity: Number
})

const Table=mongoose.model("table",tableSchema)

export default Table;