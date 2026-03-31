import { createContext, useState, useContext, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const checkUser = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setUser(null);
            setLoading(false);
            return;
        }

        try {
            const { data } = await api.get("/me");
            setUser(data);
        } catch (error) {
            localStorage.removeItem('token');
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkUser();
    }, []);

    const login = async (credentials) => {
        const { data } = await api.post("/login", credentials);
        if (data.token) {
            localStorage.setItem('token', data.token);
        }
        setUser(data.user);
        return data; // to be handled by UI for success
    };

    const register = async (credentials) => {
        const { data } = await api.post("/register", credentials);
        // Do not auto-login after register based on user request
        return data;
    };

    const logout = async () => {
        try {
            await api.post("/logout");
        } catch(error) {
            console.error("Logout failed", error);
        } finally {
            localStorage.removeItem('token');
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);