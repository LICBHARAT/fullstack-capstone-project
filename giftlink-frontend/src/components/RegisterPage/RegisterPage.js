import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { urlConfig } from '../../config';
import { useAppContext } from '../../context/AuthContext';
import './RegisterPage.css';

function RegisterPage() {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { setIsLoggedIn, setUserName } = useAppContext();

    const handleRegister = async (event) => {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch(
                `${urlConfig.backendUrl}/api/auth/register`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        firstName,
                        lastName,
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.authtoken) {
                throw new Error(data.message || 'Registration failed');
            }

            sessionStorage.setItem('auth-token', data.authtoken);
            sessionStorage.setItem('name', data.name);
            sessionStorage.setItem('email', data.email);

            setUserName(data.name);
            setIsLoggedIn(true);

            navigate('/app', { replace: true });

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mt-5">
            <div className="register-card">
                <h2 className="mb-4">Register</h2>

                <form onSubmit={handleRegister}>
                    <label htmlFor="firstName">First Name</label>
                    <input
                        id="firstName"
                        className="form-control mb-3"
                        value={firstName}
                        onChange={e => setFirstName(e.target.value)}
                        autoComplete="given-name"
                        required
                    />

                    <label htmlFor="lastName">Last Name</label>
                    <input
                        id="lastName"
                        className="form-control mb-3"
                        value={lastName}
                        onChange={e => setLastName(e.target.value)}
                        autoComplete="family-name"
                        required
                    />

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

                    {error && (
                        <div className="text-danger mb-3" role="alert">{error}</div>
                    )}

                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        className="form-control mb-3"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        autoComplete="new-password"
                        minLength={8}
                        required
                    />

                    <button
                        type="submit"
                        className="btn btn-primary w-100"
                        disabled={loading}
                    >
                        {loading ? 'Registering...' : 'Register'}
                    </button>
                </form>

                <p className="mt-3 text-center">
                    Already registered? <Link to="/app/login">Login</Link>
                </p>
            </div>
        </div>
    );
}

export default RegisterPage;
