import exp from "express";
import expressAsyncHandler from "express-async-handler";
import User from "../schemas/UserSchema.js";
import verifyToken from "../middleware/verifyToken.js";
import isAdmin from "../middleware/isAdmin.js";

const userApi = exp.Router();

// ADMIN — Get all users
userApi.get(
  "/users",
  verifyToken,
  isAdmin,
  expressAsyncHandler(async (req, res) => {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json({ users });
  })
);

export default userApi;
