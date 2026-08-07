const mongoose = require("mongoose")


const tokenBlackListSchema = new mongoose.Schema({
    token: {
        type: String,
        required: [true, "Token is required"],
        unique: true,
    }, 
    blackListedAt: {
        type: Date,
        default: Date.now,
        immutable: true
    }
},{
    timestamps: true
})

tokenBlackListSchema.index({createdAt : 1}, {
    expiredAfterSeconds: 60*60*24*3
})

const tokenBlackListModel = mongoose.model("tokenBlackList", tokenBlackListSchema)

module.exports = tokenBlackListModel