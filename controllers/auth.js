const User = require("../models/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken")
const crypto = require("crypto")

//REGISTER 
exports.register= async (req, res) => {
    try {
        const {name, email, password, phone} = req.body;

        if(!name || !email || !password)
        {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }
        const existingUser =await User.findOne({email});
        if(existingUser)
        {
            return res.status(409).json({
                success: false,
                message: "User already exists with this email"
            });
        }

        //3 HASH PASSWORD
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        //4 CREATE USER (DEDAULT ROLE =BUYER)
        await User.create({
            name,
            email,
            password: hashedPassword,
            phone,
            roles: ["BUYER"]
        });

        // 5 SEND RESPONSE
        return res.status(201).json({
            success: true,
            message: "User registered successfully"
        });

    } catch (error) {

        console.error("Register error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server error"
        });
    }
}

//LOGIN
exports.login = async (req, res) => {
    try {
        const {email, password} =req.body;

        //1 VALIDATE IMPUT
        if(!email || !password)
        {
            return res.status(400).json({
                success: false,
                message: "Email and Password are required"
            });
        }

        // 2 FIND USER
        const user = await User.findOne({ email });
            if(!user)
            {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email"
                });
            }
        

        //3 COMPARE PASSWORD
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch)
        {
            return res.status(401).json({
                success: false,
                message: "Invalid password"
            });
        }

        //4 GENERATE TOKEN
        const token = jwt.sign(
            {
                id: user._id,
                role: user.roles
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d"}
        );

        //5 SEND RESPONSE
        return res.status(200).json({
            success: true,
            message: "Login successful",
            token
        })
    } catch (error) {
        
        console.error("Login error: ",error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
        
    }
    
}

//FORGOT PASSWORD
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if(!email)
        {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            })
        }

        const user = await User.findOne({email});
        console.log(user);
        

        if(!user)
        {
            return res.status(404).json({
                success: false,
                message: "mail id does not exist"
            })
        }

        //GENERATE RANDOM RESET TOKEN(PLAIN)
        const resetToken = crypto.randomBytes(32).toString("hex");

        // HASH THE TOKEN BEFORE STORING
        const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex")

        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

        await user.save();

        //TODO: SEND EMAIL (JUST LOG IT FOR NOW)
        console.log(`Password reset link: http://localhost:3000/reset-password?token=${resetToken}`);

        return res.status(200).json({
            success: true,
            message: "Reset link has been sent to your mail"
        })

    } catch (error) {
        console.error("Forgot Password error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })        
    }
    
}

// RESET PASSWORD
exports.resetPassword = async (req, res) => {
    try {
        const {token, newPassword} = req.body;

        if(!token || !newPassword)
        {
            return res.status(400).json({
                success: false,
                message: "Token and new password are required"
            });
        }

        // HASH THE RECEVED TOKEN
        const hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

        // FIND USER WITH VALID TOKEN AND EXPIRY
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: {$gt: Date.now()}
        });

        if(!user)
        {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset token"
            })
        }

        //HASH NEW PASSWORD
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        //UPDATE PASSWORD AND CLEAR RESET FIELDS
        user.password = hashedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successful"
        })
    } catch (error) {
        
        console.error("Reset password error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
        
    }    
}