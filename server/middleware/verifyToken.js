import jwt from "jsonwebtoken"
import dotenv from "dotenv"
dotenv.config()

const verifyToken=(req,res,next) => {
    try{
        const authHeader=req.headers.authorization;
        if(!authHeader)
        {
            return res.status(401).json({message:"Token missing"})
        }
        
        const token=authHeader.split(" ")[1];
        const decoded=jwt.verify(token,process.env.JWT_SECRET_KEY)
        req.user=decoded
        next()
    }catch(err)
    {
        return res.status(401).json({
            message: "Invalid Token",
        });
    }
}

export default verifyToken