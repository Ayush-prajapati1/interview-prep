import { Navigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";

const Protected = ({ children }) => {
    const { user, loading, error } = useAuth();

    if (loading) {
        return <main><h1>Loading...</h1></main>;
    }

    if (error) {
        return <main><p role="alert">{error}</p></main>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default Protected