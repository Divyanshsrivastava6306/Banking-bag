const mongoose = require("mongoose")

async function connectToDB(){
   try {
      await mongoose.connect(process.env.MONGO_URI)
      console.log("Server connected to DB")
   } catch(err) {
      console.log("Error connecting DB", err)
      process.exit(1)
   }
}

module.exports = connectToDB