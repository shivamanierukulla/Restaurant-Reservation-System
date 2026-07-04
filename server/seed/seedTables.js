import Table from "../schemas/TableSchema.js";


const predefinedTables = [
  // Capacity 2
  { tableNumber: 1, capacity: 2 },
  { tableNumber: 2, capacity: 2 },
  { tableNumber: 3, capacity: 2 },

  // Capacity 4
  { tableNumber: 4, capacity: 4 },
  { tableNumber: 5, capacity: 4 },
  { tableNumber: 6, capacity: 4 },

  // Capacity 6
  { tableNumber: 7, capacity: 6 },
  { tableNumber: 8, capacity: 6 },
  { tableNumber: 9, capacity: 6 },

  // Capacity 8
  { tableNumber: 10, capacity: 8 },
  { tableNumber: 11, capacity: 8 },
  { tableNumber: 12, capacity: 8 },

  // Capacity 10
  { tableNumber: 13, capacity: 10 },
  { tableNumber: 14, capacity: 10 },
  { tableNumber: 15, capacity: 10 },

  // Capacity 12
  { tableNumber: 16, capacity: 12 },
  { tableNumber: 17, capacity: 12 },
  { tableNumber: 18, capacity: 12 },

  // Capacity 14
  { tableNumber: 19, capacity: 14 },
  { tableNumber: 20, capacity: 14 },
  { tableNumber: 21, capacity: 14 },

  // Capacity 16
  { tableNumber: 22, capacity: 16 },
  { tableNumber: 23, capacity: 16 },
  { tableNumber: 24, capacity: 16 }
];

const seedTable=async () => {
   //if tables are empty then predefined tables are inserted and admin can also add or modify the tables
   try {
    const tableCount = await Table.countDocuments();

    if (tableCount === 0) {
      await Table.insertMany(predefinedTables);
      console.log("Default tables seeded successfully.");
    } else {
      console.log("Tables already exist. Skipping seed.");
    }
  } catch (error) {
    console.error("Error seeding tables:", error.message);
  }
}

export default seedTable