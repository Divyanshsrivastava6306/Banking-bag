const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken")
const tokenBlackListModel = require("../models/blacklist.model")

async function authMiddleware(req, res, next){
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(401).json({
            message: "Unauthorised access token is missing"
        })
    }
     const isBlackListed = await tokenBlackListModel.findOne({token})

    if(isBlackListed){      
        return res.status(401).json({
            message: "Unauthorised access, Token is blacklisted"
        })
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        const user = await userModel.findById(decoded.userId)
        req.user = user
        next()
        
    }catch(err){
        return res.status(401).json({
            message: "Unauthorised access, Token is invalid"
        })
    }
}

async function authSystemUserMiddleware(req,res,next){

    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]

    console.log("AUTH HEADER:", req.headers.authorization);
    console.log("COOKIES:", req.cookies);

    if(!token){
        return res.status(401).json({
            message: "Unauthorised access token is missing"
        })
    }

    const isBlackListed = await tokenBlackListModel.findOne({token})

    if(isBlackListed){      
        return res.status(401).json({
            message: "Unauthorised access, Token is blacklisted"
        })
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await userModel.findById(decoded.userId).select("+systemUser")

        if(!user.systemUser){
            return res.status(403).json({
                message: "Forbidden access, User is not a system user"
            })
        }

        req.user = user

        next()

    }catch(err){
        return res.status(401).json({
            message: "Unauthorised access, Token is invalid"
        })
    }
}

module.exports = {
    authMiddleware,
    authSystemUserMiddleware
}