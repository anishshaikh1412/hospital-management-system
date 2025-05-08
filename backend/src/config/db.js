import mongoose from "mongoose";

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URL, {            
        });    

        console.log(`MongoDB is successfully Connected: ${conn.connection.host}`);
    }
    catch (err) {
        console.log(err + "Connection failed to MongoDB");
        process.exit(1);
    }
}

export default connectDB;