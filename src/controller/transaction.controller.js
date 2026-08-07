const transactionModel = require("../models/transaction.model")
const ledgerModel = require("../models/ledger.model")
const accountModel = require("../models/account.model")
const emailService = require("../services/email.service")
const mongoose = require("mongoose")

async function createTransaction(req, res) {
    
        const {fromAccount, toAccount, amount, idempotencyKey} = req.body
        
        if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
            return res.status(400).json({
                message: "Missing required fields"
            })
        }

        const fromUserAccount = await accountModel.findOne({
            _id: fromAccount
        })

        const toUserAccount = await accountModel.findOne({
            _id: toAccount
        })

        if (!fromUserAccount || !toUserAccount){
            return res.status(400).json({
                message: "Invalid Accounts"
            })
        }
        
         const isTransactionExist = await transactionModel.findOne({
          idempotencyKey: idempotencyKey
      })

    

    if (isTransactionExist){
        if (isTransactionExist.status === "COMPLETED"){
            return res.status(200).json({
                message: "Transaction is completed",
                transaction: isTransactionExists
            })
        }
        if (isTransactionExist.status === "PENDING"){
            return res.status(200).json({
                message: "Transaction is pending"
            })
        } 
        if (isTransactionExist.status === "FAILED"){
            return res.status(200).json({
                message: "Transaction is failed"
            })
        }
        if (isTransactionExist.status === "REVERSED"){
            return res.status(200).json({
                message: "Transaction is reversed"
            })
        }   
    }

     if (fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE"){
        return res.status(400).json({
            message: "Account is not active"
        })
     }


      const balance = await fromUserAccount.getBalance()

      if (balance < amount){
        return res.status(400).json({
            message: "Insufficient balance"
        })
      }

      let transaction;
      try{
        const session = await mongoose.startSession()
        session.startTransaction()

       transaction = new transactionModel({
          fromAccount,
          toAccount,
          amount,
          idempotencyKey,
          status: "PENDING"
});

        await transaction.save({ session });

        const debitLedgerEntry = await ledgerModel.create([{
            account: fromAccount,
            amount: amount,
            transaction: transaction._id,
            type: "DEBITED"
        }], {session})

        await (() => {
            return new Promise((resolve) => setTimeout(resolve, 15*1000))
        })()

        const creditLedgerEntry = await ledgerModel.create([{
            account: toAccount,
            amount: amount,
            transaction: transaction._id,
            type: "CREDITED"
        }], {session})

         await transactionModel.findOneAndUpdate(
            {_id: transaction._id},
            {status: "COMPLETED"},
            {session}
         )

        await session.commitTransaction()
        session.endSession()

      } catch(error){
        return res.status(500).json({
            message: "transaction failed"
        })
      }

        await emailService.sendTransactionEmail(req.user.email, req.user.name, amount, fromUserAccount._id, toUserAccount._id )
           
             return res.status(201).json({
                message: "Transaction completed successfully",
                transaction: transaction
            })
}

async function createInitialFundTransaction(req,res){

    const {toAccount, amount, idempotencyKey} = req.body

    if(!toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message: "Missing required fields"
        })
    }
    const toUserAccount = await accountModel.findById(toAccount)

    if(!toUserAccount){
        return res.status(400).json({
            message: "Invalid to account"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        user: req.user._id
    })

    console.log("FROM USER ACCOUNT:", fromUserAccount);

    if(!fromUserAccount){
        return res.status(400).json({
            message:"System account not found"
        })
    }

    if (fromUserAccount._id.toString() === toAccount.toString()) {
    return res.status(400).json({
        message: "Sender and receiver cannot be same"
    });
}

    const session = await mongoose.startSession()
    session.startTransaction()     
    
    try{
        const transaction = new transactionModel({
            fromAccount: fromUserAccount._id,
            toAccount,
            amount,
            idempotencyKey,
            type: "INITIAL_FUND"
        }) 
        
        await transaction.save({ session });
        
        const debitLedgerEntry = await ledgerModel.create([{
            account: fromUserAccount._id,
            amount: amount,
            transaction: transaction._id,
            type: "DEBITED"
        }], {session})

        const creditLedgerEntry = await ledgerModel.create([{
            account: toAccount,
            amount: amount,
            transaction: transaction._id,
            type: "CREDITED"
        }], {session})

        transaction.status = "COMPLETED"
        await transaction.save({session})   

        await session.commitTransaction()
        session.endSession()

        return res.status(201).json({
            message: "Initial fund transaction completed successfully",
            transaction: transaction    
        })
    }
    catch(error) {
        await session.abortTransaction()
        session.endSession()
        console.error("Error creating initial fund transaction:", error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
     }
}

module.exports = {
    createTransaction,
    createInitialFundTransaction
}
    

    
        
        
