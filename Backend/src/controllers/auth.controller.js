//Importamos el modelo de datos
import User from '../models/user.model.js';
import bcryptjs from 'bcryptjs';
import { createAccessToken } from '../libs/jwt.js';

//Funcion para registrar un usuario
export const register = async (req, res) => {
    const {username , email, password} = req.body;

    try {
        //Validamos que el email no este registrado en la base de datos
        const userFound = await User.findOne({email});
        if(userFound) // Ya se encuentra el email registrado en la base de datos
        return res.status(400)//Retornamos error en el registro
        .json({message:['El email ya esta registrado']});

        //Encriptar la contrasena
        const passwordHash = await bcryptjs.hash(password,10);
        const newUser = new User({
            username,
            email,
            password: passwordHash
        });
        //console.log(newUser);
        const userSaved = await newUser.save();
        //Generamos la cookie de inicio de sesion
        const token = await createAccessToken({id: userSaved._id});
        res.cookie('token', token);
        res.json({
            id: userSaved._id,
            username: userSaved.username,
            email: userSaved.email
        });
    } catch (error) {
        console.log(error);
        console.log('Error al registrar');
        return res.status(400) // Retornamos el error en el registro
        .json({message:['Error al registrar el usuario']});
    }   
    //console.log(username,email,password);
    //res.send('Register');
    //logica para registrar un usuario
    //logica para generar el token
    //
};//Fin de register

//Funcion para login de un usuario
export const login = async (req, res) => {
    const {email,password} = req.body;
    try {
        //Buscamos el email en la base de datos
        const userFound = await User.findOne({email});
        //No se encuentra en la base de datos
        if(!userFound)
            return res.status(400).json({message:["Usario no encontrado"]})
        //Comparamos el password que envio el usuario con el de la db
        const isMatch= await bcryptjs.compare(password, userFound.password);
        if(!isMatch)//No coincide
        return res.status(400).json({message: ["Password no coincide"]});
        //Existe en la db y su password es correcto
        //Generamos el token de inicio de sesion y retornamos sus datos
        const token = await createAccessToken({id: userFound._id});
        res.cookie('token',token);
        res.json({
            id: userFound._id,
            username: userFound.username,
            email:userFound.email
        })
    } catch (error)  {
        console.log(error);
        console.log(["Error al iniciar sesion"]);
        return res.status(400)
        .json({message:["Error al iniciar sersion"]});
    }
};//Fin de login

//Funcion para cerrar sesion
export const logout = (req,res) => {
    res.cookie("token","", {
        expires: new Date(0)
    });
    return res.sendStatus(200);
}//Fin de logout

//Funcion para perfil de usuario
export const profile = async (req,res)=>{
    //res.json(req.user);

    const userFound = await User.findById(req.user.id);

    if(!userFound) // No se encontro en la base de datos
    return res.status(400).json({message:["Usuario no encontrado"]});

    res.json({
        id:userFound.id,
        username:userFound.username,
        email:userFound.email
    })
}//Fin de profile