// import mongoose from "mongoose";

// const ConnectDB = async ()=>{
//     const uri = process.env.MONGO_URI;

//     try {
//         const conn = await mongoose.connect(uri);

//         console.log(`Mongo connect to  ${conn.connection.host} `);

        
//     } catch (error) {
//         console.log(`MongoDB connection failed ${error}`);
//         process.exit(1);
        
//     }

    


// }

// export default ConnectDB;


import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Error handling after initial connection
    mongoose.connection.on('error', (err) => {
      console.error(`MongoDB connection error: ${err}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
    });

    // Handle Node.js process termination
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('MongoDB connection closed through app termination');
      process.exit(0);
    });

  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
