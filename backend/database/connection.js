// ======================================================
// DaMail Database Connection
// Version 3.0
// A product of cAlchemy NexTech
// ======================================================

// ======================================================
// MODULES
// ======================================================

const mongoose = require("mongoose");

// ======================================================
// CONFIGURATION
// ======================================================

mongoose.set("strictQuery", true);

// ======================================================
// CONNECT DATABASE
// ======================================================

async function connectDB() {

    const uri =

        process.env.MONGO_URI ||

        "mongodb://127.0.0.1:27017/damail";

    try {

        await mongoose.connect(uri, {

            autoIndex: true,

            serverSelectionTimeoutMS: 10000,

            socketTimeoutMS: 45000,

            family: 4

        });

        console.log(

            "✓ MongoDB connected"

        );

        return mongoose.connection;

    }

    catch (error) {

        console.error("");

        console.error("====================================");

        console.error("DATABASE CONNECTION FAILED");

        console.error("====================================");

        console.error(error.message);

        console.error("====================================");

        process.exit(1);

    }

}

// ======================================================
// CONNECTION EVENTS
// ======================================================

mongoose.connection.on(

    "connected",

    () => {

        console.log(

            "✓ Database ready"

        );

    }

);

mongoose.connection.on(

    "reconnected",

    () => {

        console.log(

            "✓ MongoDB reconnected"

        );

    }

);

mongoose.connection.on(

    "disconnected",

    () => {

        console.warn(

            "⚠ MongoDB disconnected"

        );

    }

);

mongoose.connection.on(

    "error",

    error => {

        console.error(

            "MongoDB Error:",

            error.message

        );

    }

);

// ======================================================
// GRACEFUL SHUTDOWN
// ======================================================

async function closeDatabase() {

    try {

        await mongoose.connection.close();

        console.log(

            "✓ MongoDB connection closed"

        );

    }

    catch (error) {

        console.error(

            error.message

        );

    }

}

// ======================================================
// EXPORTS
// ======================================================

module.exports = connectDB;

module.exports.closeDatabase = closeDatabase;
