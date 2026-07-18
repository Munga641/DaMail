// ======================================================
// DaMail Authentication Middleware
// Version 5.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

// ======================================================
// IMPORTS
// ======================================================

const jwt = require("jsonwebtoken");

const User = require("../models/User");

// ======================================================
// AUTHENTICATION
// ======================================================

const auth = async (

    req,

    res,

    next

) => {

    try{

        //----------------------------------------------
        // JWT Secret
        //----------------------------------------------

        if(

            !process.env.JWT_SECRET

        ){

            return res.status(500).json({

                success:false,

                message:

                    "JWT configuration error."

            });

        }

        //----------------------------------------------
        // Authorization Header
        //----------------------------------------------

        const authorization =

            req.headers.authorization;

        if(

            !authorization

        ){

            return res.status(401).json({

                success:false,

                message:

                    "Authorization header is missing."

            });

        }

        //----------------------------------------------
        // Bearer Format
        //----------------------------------------------

        if(

            !authorization.startsWith(

                "Bearer "

            )

        ){

            return res.status(401).json({

                success:false,

                message:

                    "Invalid authorization format."

            });

        }

        //----------------------------------------------
        // Extract Token
        //----------------------------------------------

        const token =

            authorization.split(" ")[1];

        if(

            !token

        ){

            return res.status(401).json({

                success:false,

                message:

                    "Authentication token missing."

            });

        }

        //----------------------------------------------
        // Verify Token
        //----------------------------------------------

        const decoded =

            jwt.verify(

                token,

                process.env.JWT_SECRET

            );

        if(

            !decoded ||

            !decoded.userId

        ){

            return res.status(401).json({

                success:false,

                message:

                    "Invalid authentication token."

            });

        }
                //----------------------------------------------
        // Find User
        //----------------------------------------------

        const user =

            await User.findById(

                decoded.userId

            ).select(

                "-password"

            );

        if(

            !user

        ){

            return res.status(401).json({

                success:false,

                message:

                    "User account not found."

            });

        }

        //----------------------------------------------
        // Account Deleted
        //----------------------------------------------

        if(

            user.isDeleted

        ){

            return res.status(403).json({

                success:false,

                message:

                    "This account has been deleted."

            });

        }

        //----------------------------------------------
        // Account Disabled
        //----------------------------------------------

        if(

            !user.isActive

        ){

            return res.status(403).json({

                success:false,

                message:

                    "This account has been disabled."

            });

        }

        //----------------------------------------------
        // Attach User
        //----------------------------------------------

        req.user = user;

        req.token = token;

        next();

    }

    catch(error){

        //----------------------------------------------
        // Token Expired
        //----------------------------------------------

        if(

            error.name ===

            "TokenExpiredError"

        ){

            return res.status(401).json({

                success:false,

                message:

                    "Session expired. Please log in again."

            });

        }

        //----------------------------------------------
        // Invalid Token
        //----------------------------------------------

        if(
            error.name ===
            
            "JsonWebTokenError"
        
        ){
            
            console.error(
                
                
                "JWT Error:",
                
                error
            
            );
            
            return res.status(401).json({
                
                success:false,
                
                message:
                
                    error.message
                
                
            });
        
        }
        
                //----------------------------------------------
        // Default Error
        //----------------------------------------------

        console.error(

            "Authentication Error:",

            error.message

        );

        return res.status(401).json({

            success:false,

            message:

                "Authentication failed."

        });

    }

};

// ======================================================
// ROLE AUTHORIZATION
// ======================================================

const authorize = (...roles) => {

    return (

        req,

        res,

        next

    ) => {

        if(

            !req.user

        ){

            return res.status(401).json({

                success:false,

                message:

                    "Authentication required."

            });

        }

        if(

            !roles.includes(

                req.user.role

            )

        ){

            return res.status(403).json({

                success:false,

                message:

                    "You do not have permission to perform this action."

            });

        }

        next();

    };

};

// ======================================================
// PREDEFINED ROLE MIDDLEWARE
// ======================================================

const adminOnly =

    authorize(

        "Administrator"

    );

const managerOrAdmin =

    authorize(

        "Administrator",

        "Manager"

    );
    // ======================================================
// OPTIONAL AUTHENTICATION
// ======================================================

const optionalAuth = async (

    req,

    res,

    next

) => {

    try{

        const authorization =

            req.headers.authorization;

        if(

            !authorization ||

            !authorization.startsWith(

                "Bearer "

            )

        ){

            return next();

        }

        const token =

            authorization.split(

                " "

            )[1];

        const decoded =

            jwt.verify(

                token,

                process.env.JWT_SECRET

            );

        if(

            !decoded ||

            !decoded.userId

        ){

            return next();

        }

        const user =

            await User.findById(

                decoded.userId

            ).select(

                "-password"

            );

        if(

            user &&

            user.isActive &&

            !user.isDeleted

        ){

            req.user = user;

            req.token = token;

        }

        next();

    }

    catch{

        next();

    }

};

// ======================================================
// EXPORTS
// ======================================================

module.exports = {

    auth,

    authorize,

    adminOnly,

    managerOrAdmin,

    optionalAuth

};

// ======================================================
// END OF FILE
// ======================================================       