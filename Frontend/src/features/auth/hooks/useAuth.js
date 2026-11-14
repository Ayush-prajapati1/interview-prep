import { useContext } from 'react';
import { AuthContext } from '../authContext.js';
import { login, register, logout } from '../services/auth.api.js';

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    const { user, setUser, loading, setLoading, error, setError } = context;

    const handleLogin = async ({ email, password }) => {
        setLoading(true);
        setError('');

        try {
            const userData = await login({ email, password });
            setUser(userData.user);
            return true;
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Unable to log in. Please try again.');
            return false;
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async ({ name, email, password }) => {
        setLoading(true);
        setError('');

        try {
            const userData = await register({ name, email, password });
            setUser(userData.user);
            return true;
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Unable to register. Please try again.');
            return false;
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        setLoading(true);
        setError('');

        try {
            await logout();
            setUser(null);
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Unable to log out. Please try again.');
            throw requestError;
        } finally {
            setLoading(false);
        }
    };

    return {
        user,
        loading,
        error,
        handleLogin,
        handleRegister,
        handleLogout,
    };
};