import { useEffect, useState } from "react";
import { getMe } from "./services/auth.api.js";
import { AuthContext } from "./authContext.js";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        getMe()
            .then(({ user: currentUser }) => {
                if (isMounted) {
                    setUser(currentUser);
                }
            })
            .catch((requestError) => {
                if (isMounted && requestError.response?.status !== 401) {
                    setError(
                        requestError.response?.data?.message ||
                        "Unable to verify your session. Please try again."
                    );
                }
            })
            .finally(() => {
                if (isMounted) {
                    setLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <AuthContext.Provider value={{ user, setUser, loading, setLoading, error, setError }}>
            {children}
        </AuthContext.Provider>
    );
};