const mongoose=require("mongoose");

const userSchema=new mongoose.Schema(
    {
        name:{
            type: String,
            required: true,
            trim: true
        },

        email:{
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password:{
            type: String,
            required: true
        },

        phone:{
            type: Number,
            required: false
        },

        roles:{
            type: [String],
            enaum: ["BUYER", "SELLER", "ADMIN"],
            default: ["BUYER"]
        },

        isActive: {
            type: Boolean,
            default: true
        },

        // FORGET PASSWORD FIELDS
        resetPasswordToken: {
            type: String
        },

        resetPasswordExpires: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User",userSchema);