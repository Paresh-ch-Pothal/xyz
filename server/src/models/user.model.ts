import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
    {
        uid: { type: String, required: true, unique: true }, // Google account ID
        email: { type: String, required: true },
        username: { type: String, required: true, unique: true },
        phone: { type: String, required: true, unique: true },
        phoneVerified: { type: Boolean, default: false }, // for SMS OTP later
        publicKey: { type: String },
        keyResetAt: { type: Date },
    },
    { timestamps: true },
)

export const User = mongoose.model('User', userSchema)