import mongoose from 'mongoose';

export const connectDB = async () =>{
    const url = process.env.MONGODB_URI;
    await mongoose.connect(url)
        .then( ()=>{
            console.log("Base de datos conectada " + url);
        })
        .catch( (error)=>{
        console.log("Error al conectare a la base de datos")
        console.log(error);
        })
} //Fin de connectDB;
