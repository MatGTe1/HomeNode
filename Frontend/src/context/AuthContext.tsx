import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import api from "../api/client";
import { jwtDecode } from "jwt-decode";

export interface User {
    id:string,
    email: string,
    role:string,
    token:string
}

interface AuthContextType {
    user:User | null;
    registerUser: (email:string, password:string) => Promise<any>;
    login: (email:string, password:string) => Promise<any>;
    logout: () => Promise<any>;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export default function AuthProvider({children} : {children:ReactNode}) {
    const [user, setUser] = useState<User | null>(null);

    useEffect(()=>{
        const savedUser = localStorage.getItem("tech_shop_user");
        if(savedUser){
            const parsedUser = JSON.parse(savedUser);
            setUser(parsedUser);
        }
    },[]);

    async function handleAuth(token:string) {
        try {
            const decodedToken = jwtDecode<any>(token);

            const userData: User = {
                id: decodedToken.sub,
                email: decodedToken.email,
                role:decodedToken.role,
                token: token
            }

            setUser(userData)
            localStorage.setItem("tech_shop_user",JSON.stringify(userData));
        } catch (error){
            console.error("Error while decoding token ", error);
        }
    }

    async function registerUser (email:string, password:string) {
        try {
            const response = await api.post("/Auth/register",{
                email,
                password
            });

            return response.data;
        } catch (error:any) {
            const message = error.response?.data.message || "Unexpected error";
            throw new Error(message)
        }
    }

    async function login (email:string, password:string) {
        try {
            const response = await api.post("/Auth/login",{
                email,
                password
            });

            const {token} = response.data;

            handleAuth(token);
            
            return response.data;
        } catch (error:any) {
            const message = error.response?.data.message || "Unexpected error";
            throw new Error(message)
        }
    }

    async function logout() {
        localStorage.removeItem("tech_shop_user");
        setUser(null);
    } 

    return <AuthContext.Provider value={{user, registerUser, login, logout}}>{children}</AuthContext.Provider>
};

export const useAuth = () =>{
    const context = useContext(AuthContext)
    if(context == null){
        throw new Error("not inside the provider");
    }
    return context;
}