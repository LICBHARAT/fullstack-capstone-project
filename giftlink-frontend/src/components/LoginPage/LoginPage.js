import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { urlConfig } from '../../config';
import { useAppContext } from '../../context/AuthContext';
import './LoginPage.css';

function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const bearerToken = sessionStorage.getItem("auth-token");
    const { setIsLoggedIn, setUserName } = useAppContext();
    const location = useLocation();
    useEffect(() => {
        if (bearerToken) navigate("/app", { replace: true });
    }, [navigate, bearerToken]);

    const handleLogin = async (event) => {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch(
                `${urlConfig.backendUrl}/api/auth/login`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                     ...(bearerToken ? {
                        'Authorization': `Bearer ${bearerToken}`
                    } : {})
                },
                    body: JSON.stringify({ email, password })
                }
            );

            const data = await response.json();
            if (response.status === 401) { setEmail(""); setPassword(""); }

            if (!response.ok || !(data.authtoken || data.token)) {
                throw new Error(data.message || 'Login failed');
            }

            sessionStorage.setItem('auth-token', data.authtoken || data.token);
            sessionStorage.setItem('name', data.name);
            sessionStorage.setItem('email', data.email);
            setUserName(data.name);
            setIsLoggedIn(true);

            const destination = location.state?.from;

            navigate(
                typeof destination === 'string' &&
                destination.startsWith('/app/details/')
                    ? destination : '/app',
                { replace: true }
            );

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mt-5">
            <div className="login-card">
                <h2 className="mb-4">Login</h2>

                {location.state?.message && (
                    <div className="alert alert-success">
                        {location.state.message}
                    </div>
                )}

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin}>
                    <label htmlFor="email">Email</label>
                    <input
                        id="email"
                        type="email"
                        className="form-control mb-3"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />

                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        className="form-control mb-3"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                    />

                    <button
                        type="submit"
                        className="btn btn-primary w-100"
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <p className="mt-3 text-center">
                    New user? <Link to="/app/register">Register</Link>
                </p>
            </div>
        </div>
    );
}

export default LoginPage;
