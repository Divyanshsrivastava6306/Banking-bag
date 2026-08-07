const mongoose = require("mongoose")

const ledgerSchema = new mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "account",
        required: [true,"Ledger must be associated with the account"],
        index: true,
        immutable: true    
    },
    amount: {
        type: Number,
        required: [true, "Amount is required"],
        immutable: true
    },
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "transaction",
        required: [true, "Ledger must be associated with the transaction"],
        index: true,
        immutable: true
    },
    type: {
        type: String,
        enum: {
            values: ["CREDITED", "DEBITED"],
            message: "Type can be either CREDITED or DEBITED" 
        },
        required: [true, "Ledger type is required"],
        immutable: true
    }
})

 function preventLedgerModification () {
    throw new Error("Ledger entries are immutable")
 }

 ledgerSchema.pre("findOneAndUpdate", preventLedgerModification)
 ledgerSchema.pre("updateOne", preventLedgerModification)
 ledgerSchema.pre("remove", preventLedgerModification)
 ledgerSchema.pre("deleteOne", preventLedgerModification)
 ledgerSchema.pre("deleteMany", preventLedgerModification)
 ledgerSchema.pre("updateMany", preventLedgerModification)
 ledgerSchema.pre("findOneAndDelete", preventLedgerModification)
 ledgerSchema.pre("findOneAndRemove", preventLedgerModification)

 const ledgerModel = mongoose.model("ledger", ledgerSchema)

 module.exports = ledgerModel