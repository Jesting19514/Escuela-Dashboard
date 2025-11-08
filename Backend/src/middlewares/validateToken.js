import { TOKEN_SECRET } from "../config.js";
import jwt from 'jsonwebtoken';

export const authRequired = (req,res,next) => {
   //Obtenemos las cookies
   const {token} = req.cookies;

   if(!token) // Si no hay un token en las cookies 
   return res.status(401).json({message: 'No token, autorizacion denegada'});

   //Verificamos el token 
    jwt.verify(token, TOKEN_SECRET, (err,user)=>{
        if (err) // Si hay un error al valida el token
        return res.status(403).json({message: 'Token Invalido'});

    //Si no hay error en el token, imprimimos el usuario que inicio sesion 
    req.user = user;
    next();
    })
}//Fin de authRequired