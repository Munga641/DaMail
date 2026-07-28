// ======================================================
// DaMail Server
// Version 4.0
// A product of cAlchemy NexTech
// Rooted in Africa, Building for the World
// ======================================================

// ======================================================
// ENVIRONMENT
// ======================================================

require("dotenv").config();

// ======================================================
// CORE MODULES
// ======================================================

const express = require("express");

const path = require("path");

const helmet = require("helmet");

const cors = require("cors");

const compression = require("compression");

const morgan = require("morgan");

const rateLimit =

require("express-rate-limit");

// ======================================================
// DATABASE
// ======================================================

const connectDB =

require("./database/connection");

const {

    closeDatabase

} = connectDB;

const seedAdministrator =

require("./database/seedAdmin");

// ======================================================
// SERVICES
// ======================================================

const {

    verifySMTP

} = require("./config/mailer");

const {

    syncInbox

} = require("./services/mailSync");

// ======================================================
// ROUTES
// ======================================================

const authRoutes =

require("./routes/authRoutes");

const emailRoutes =

require("./routes/emailRoutes");

const attachmentRoutes =

require("./routes/attachmentRoutes");

const notificationRoutes =

require("./routes/notificationRoutes");

const profileRoutes =

require("./routes/profileRoutes");

// ======================================================
// EXPRESS
// ======================================================

const app = express();

const API = "/api";

// ======================================================
// SERVER VARIABLES
// ======================================================

const PORT =

    Number(

        process.env.PORT

    ) || 3000;

let mailSyncTimer = null;

let mailSyncRunning = false;

let shuttingDown = false;

const API_RATE_LIMIT_MAX =

    Number(

        process.env.API_RATE_LIMIT_MAX

    ) || 1000;

// ======================================================
// TRUST PROXY
// ======================================================

app.set(

    "trust proxy",

    1

);

// ======================================================
// ENVIRONMENT VALIDATION
// ======================================================

const requiredEnvironment = [

    "PORT",

    "MONGO_URI",

    "JWT_SECRET",

    "SMTP_USER",

    "SMTP_PASS"

];

const missing =

    requiredEnvironment.filter(

        variable =>

            !process.env[variable]

    );

if(

    missing.length

){

    console.error("");

    console.error(

        "===================================="

    );

    console.error(

        "Missing Environment Variables"

    );

    console.error(

        "===================================="

    );

    missing.forEach(variable=>{

        console.error(

            `• ${variable}`

        );

    });

    console.error(

        "===================================="

    );

    process.exit(1);

}

// ======================================================
// SECURITY
// ======================================================

app.use(

    helmet({

        crossOriginResourcePolicy:false

    })

);

app.use(

    compression()

);

app.use(

    rateLimit({

        windowMs:

            15 * 60 * 1000,

        max:API_RATE_LIMIT_MAX,

        standardHeaders:true,

        legacyHeaders:false,

        skip:req =>

            req.method === "OPTIONS" ||

            req.path === `${API}/health`,

        message:{

            success:false,

            message:

                "Too many requests. Please try again later."

        }

    })

);

// ======================================================
// CORS
// ======================================================

const allowedOrigins = [

    process.env.CLIENT_URL,

    process.env.APP_URL,

    "http://localhost:3000",

    "http://127.0.0.1:3000",

    "http://localhost:5173",

    "http://127.0.0.1:5173",

    "http://localhost:5500",

    "http://127.0.0.1:5500",

    "https://damail-1.onrender.com"

].filter(Boolean);

app.use(

    cors({

        origin(origin, callback) {

            if (

                !origin ||

                allowedOrigins.includes(origin)

            ) {

                return callback(null, true);

            }

            console.warn(`Blocked Origin: ${origin}`);

            return callback(new Error("Origin not allowed."));

        },

        credentials: true

    })

);

// ======================================================
// BODY PARSERS
// ======================================================

app.use(

    express.json({

        limit:"15mb"

    })

);

app.use(

    express.urlencoded({

        extended:true,

        limit:"15mb"

    })

);

// ======================================================
// FRONTEND ROUTES
// ======================================================

app.get(

    "/",

    (

        req,

        res

    ) => {

        res.sendFile(

            path.join(

                __dirname,

                "..",

                "frontend",

                "index.html"

            )

        );

    }

);

app.get(

    "/dashboard",

    (

        req,

        res

    ) => {

        res.sendFile(

            path.join(

                __dirname,

                "..",

                "frontend",

                "dashboard.html"

            )

        );

    }

);

// ======================================================
// REQUEST LOGGING
// ======================================================

app.use(

    morgan(

        ":method :url :status :response-time ms"

    )

);

// ======================================================
// HEALTH CHECK
// ======================================================

app.get(

    `${API}/health`,

    async (

        req,

        res

    ) => {

        try{

            const health = {

                success:true,

                application:"DaMail",

                version:"4.0",

                status:"online",

                environment:

                    process.env.NODE_ENV ||

                    "development",

                uptime:

                    Math.floor(

                        process.uptime()

                    ),

                timestamp:

                    new Date(),

                mailSyncRunning

            };

            return res.status(200).json(

                health

            );

        }

        catch(error){

            return res.status(500).json({

                success:false,

                status:"error",

                message:

                    error.message

            });

        }

    }

);

// ======================================================
// API ROUTES
// ======================================================

app.use(

    `${API}/auth`,

    authRoutes

);

app.use(

    `${API}/emails`,

    emailRoutes

);

app.use(

    `${API}/attachments`,

    attachmentRoutes

);

app.use(

    `${API}/notifications`,

    notificationRoutes

);

app.use(

    `${API}/profile`,

    profileRoutes

);

// ======================================================
// API ROOT
// ======================================================

app.get(

    API,

    (

        req,

        res

    ) => {

        res.json({

            success:true,

            application:"DaMail",

            version:"4.0",

            company:

                "cAlchemy NexTech",

            message:

                "DaMail API is running.",

            endpoints:{

                health:

                    `${API}/health`,

                authentication:

                    `${API}/auth`,

                emails:

                    `${API}/emails`,

                notifications:

                    `${API}/notifications`,

                profile:

                    `${API}/profile`

            }

        });

    }

);

// ======================================================
// STATIC FILES
// ======================================================

app.use(

    express.static(

        path.join(

            __dirname,

            "..",

            "frontend"

        )

    )

);

app.use(

    "/uploads",

    express.static(

        "uploads"

    )

);

// ======================================================
// 404 HANDLER
// ======================================================

app.use(

    (

        req,

        res

    ) => {

        res.status(404).json({

            success:false,

            message:

                `Route '${req.originalUrl}' was not found.`

        });

    }

);

// ======================================================
// GLOBAL ERROR HANDLER
// ======================================================

app.use(

    (

        err,

        req,

        res,

        next

    ) => {

        if(

            res.headersSent

        ){

            return next(

                err

            );

        }

        console.error("");

        console.error(

            "========================================"

        );

        console.error(

            "DaMail Server Error"

        );

        console.error(

            "========================================"

        );

        console.error(

            err.stack ||

            err

        );

        console.error(

            "========================================"

        );

        res.status(

            err.status ||

            500

        ).json({

            success:false,

            message:

                err.message ||

                "Internal Server Error."

        });

    }

);
// ======================================================
// MAIL SYNCHRONIZATION
// ======================================================

async function runMailSync() {

    if (

        mailSyncRunning

    ) {

        console.log(

            "Mail synchronization already running."

        );

        return;

    }

    mailSyncRunning = true;

    try {

        console.log("");

        console.log(

            "================================"

        );

        console.log(

            "Starting mailbox synchronization..."

        );

        console.log(

            "================================"

        );

        await syncInbox();

        console.log(

            "Mailbox synchronized successfully."

        );

    }

    catch (error) {

        console.error("");

        console.error(

            "================================"

        );

        console.error(

            "MAIL SYNCHRONIZATION FAILED"

        );

        console.error(

            "================================"

        );

        console.error(

            error.stack ||

            error

        );

    }

    finally {

        mailSyncRunning = false;

        console.log(

            "Mailbox synchronization finished."

        );

    }

}

// ======================================================
// STARTUP
// ======================================================

async function startup(){

    try{

        console.clear();

        console.log("");

        console.log("====================================================");

        console.log("                 DaMail Server v4.0");

        console.log("");

        console.log("          A product of cAlchemy NexTech");

        console.log("");

        console.log("       Rooted in Africa, Building for the World");

        console.log("====================================================");

        console.log("");

        //--------------------------------------------------
        // DATABASE
        //--------------------------------------------------

        console.log(

            "Connecting to MongoDB..."

        );

        await connectDB();

        console.log(

            "MongoDB Connected."

        );

        //--------------------------------------------------
        // ADMINISTRATOR
        //--------------------------------------------------

        console.log(

            "Preparing administrator..."

        );

        await seedAdministrator();

        console.log(

            "Administrator ready."

        );

//--------------------------------------------------
// BACKGROUND SERVICES
//--------------------------------------------------

setImmediate(async () => {

        //--------------------------------------------------
        // SMTP
        //--------------------------------------------------

        console.log("");

        console.log("Verifying SMTP server...");

        try {
            
            const smtpReady = await verifySMTP();
            
            if (smtpReady) {
                
                console.log("SMTP verification completed.");
            
            }
            
            else {
                
                console.warn("SMTP server unavailable.");
                
                console.warn("Email sending is temporarily disabled.");
            
            }
        
        }
        
        catch (error) {
            
            console.error("SMTP startup failed.");
            
            console.error(error.message);
        
        }

        //--------------------------------------------------
        // INITIAL MAIL SYNC
        //--------------------------------------------------

        console.log("");

        console.log("Starting initial mailbox synchronization...");
        
        try {
            
            await runMailSync();
            
            console.log("Mailbox synchronized successfully.");
        
        }
        
        catch (error) {
            
            console.error("Background synchronization failed.");
            
            console.error(error.message);
        
        }

        //--------------------------------------------------
        // SCHEDULED SYNC
        //--------------------------------------------------

        mailSyncTimer = setInterval(
            
            async () => {
                
                try {
                    
                    await runMailSync();
                
                }
                
                catch (error) {
                    
                    
                    console.error("Scheduled synchronization failed.");
                    
                    console.error(error.message);
                
                }
            
            },
            
            60 * 1000
        
        );
        
        console.log("Automatic synchronization enabled (60 seconds).");
    
    });

        //--------------------------------------------------
        // STARTUP SUMMARY
        //--------------------------------------------------

        console.log("");

        console.log("====================================================");

        console.log("DaMail API Ready");

        console.log("====================================================");

        console.log(

            `Server   : http://localhost:${PORT}`

        );

        console.log(

            `API Root : http://localhost:${PORT}${API}`

        );

        console.log(

            `Health   : http://localhost:${PORT}${API}/health`

        );

        console.log(

            `Started  : ${new Date().toLocaleString()}`

        );

        console.log("====================================================");

        console.log("");

    }

    catch(error){

        console.error("");

        console.error("====================================================");

        console.error("DaMail Startup Failed");

        console.error("====================================================");

        console.error(

            error.stack ||

            error

        );

        console.error("====================================================");

        process.exit(1);

    }

}
// ======================================================
// HTTP SERVER
// ======================================================

const server = app.listen(PORT, () => {

    console.log("================================");

    console.log("EXPRESS IS NOW LISTENING");

    console.log(`PORT: ${PORT}`);

    console.log("================================");

});

startup();

// ======================================================
// GRACEFUL SHUTDOWN
// ======================================================

async function shutdown(

    signal

){

    if(

        shuttingDown

    ){

        return;

    }

    shuttingDown = true;

    console.log("");

    console.log(

        "===================================================="

    );

    console.log(

        `${signal} received.`

    );

    console.log(

        "Shutting down DaMail..."

    );

    console.log(

        "===================================================="

    );

    //------------------------------------------
    // Stop Mail Synchronization
    //------------------------------------------

    if(

        mailSyncTimer

    ){

        clearInterval(

            mailSyncTimer

        );

        mailSyncTimer = null;

        console.log(

            "Mail synchronization stopped."

        );

    }

    //------------------------------------------
    // Close HTTP Server
    //------------------------------------------

    server.close(

        async () => {

            console.log(

                "HTTP Server closed."

            );

            await closeDatabase();

            console.log(

                "Shutdown complete."

            );

            process.exit(

                0

            );

        }

    );

}

// ======================================================
// PROCESS SIGNALS
// ======================================================

process.on(

    "SIGINT",

    () =>

        shutdown(

            "SIGINT"

        )

);

process.on(

    "SIGTERM",

    () =>

        shutdown(

            "SIGTERM"

        )

);

// ======================================================
// UNCAUGHT EXCEPTION
// ======================================================

process.on(

    "uncaughtException",

    error => {

        console.error("");

        console.error(

            "===================================================="

        );

        console.error(

            "UNCAUGHT EXCEPTION"

        );

        console.error(

            "===================================================="

        );

        console.error(

            error.stack ||

            error

        );

        console.error(

            "===================================================="

        );

    }

);

// ======================================================
// UNHANDLED PROMISE REJECTION
// ======================================================

process.on(

    "unhandledRejection",

    error => {

        console.error("");

        console.error(

            "===================================================="

        );

        console.error(

            "UNHANDLED PROMISE REJECTION"

        );

        console.error(

            "===================================================="

        );

        console.error(

            error.stack ||

            error

        );

        console.error(

            "===================================================="

        );

    }

);

// ======================================================
// EXPORT
// ======================================================

module.exports = app;

// ======================================================
// END OF FILE
// ======================================================
