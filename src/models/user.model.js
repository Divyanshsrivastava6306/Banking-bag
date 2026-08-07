const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema({
    email:{
        type : String,
        required : [true, "Email is required" ],
        trim : true,
        lowercase : true,
        match : [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,],
        unique : [true, "Email should be unique"]
    },
     name:{
          type : String,
          required : [true, "Name is required"]
     },
     password:{
              type : String,
              required : [true, "Password is required"],
              minlength : [6, "Password should have atleast 6 characters"],
              select : false
     },
     systemUser:{
        type: Boolean,
        default: false,
        immutable: true,
        select: false
     }
    
}, {
    timestamps : true
})
    userSchema.pre("save", async function(next){
        if(!this.isModified("password")){
            return 
}
    const hash = await bcrypt.hash(this.password, 10) 
        this.password = hash
        return 
    
}) 
   userSchema.methods.comparePassword = async function (enteredPassword){
    return await bcrypt.compare(enteredPassword, this.password) 
}
  const userModel = mongoose.model("user", userSchema)

  module.exports = userModel 