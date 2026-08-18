const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const login = async(req, res)=>{
    try{
        const { email, password } = req.body;

        //validate request
        if(!email || !password){
            return res.status(400).json({
                success: false,
                message: "Email and Password are required"
            });
        }

        //find user by email
        const [users] = await db.execute(
            "SELECT id, name, email, password_hash FROM users WHERE email = ?", [email]
        );

        if(users.length === 0){
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const user = users[0];
        //compare password with bcrypt hash
        const passwordMatch = await bcrypt.compare(password, user.password_hash);

        if(!passwordMatch){
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // create JWT
        const token = jwt.sign({
            userId: user.id,
            email: user.email
        }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN
        });

        return res.status(200).json({
            success: true,
            message: "Login Successful",
            token,
            user:{
                id: user.id,
                name: user.name,
                email: user.email
            }
        })
    }catch(error){
        console.error("Login error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

module.exports = {
    login
};