import User from "../schemas/UserSchema.js";
import bcrypt  from "bcryptjs";

const seedAdmin= async () =>{
  try {
    const adminExists = await User.findOne({ role: "admin" });

    if (adminExists) {
      console.log(" Admin already exists. Skipping seed.");
      return;
    }

    const hashedPassword = await bcrypt.hash("Restaurant@2026", 10);

    await User.create({
      username: "admin",
      email: "admin@restaurant.com",
      password: hashedPassword,
      role: "admin",
    });

    console.log(" Admin account created successfully.");
  } catch (error) {
    console.error(" Error seeding admin:", error.message);
  }
}

export default seedAdmin