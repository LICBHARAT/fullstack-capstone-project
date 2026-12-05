import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export default function Navbar() {
    const navigate = useNavigate();
    useLocation();

    const isLoggedIn = Boolean(
        sessionStorage.getItem('auth-token')
    );

    const userName = sessionStorage.getItem('name');

    const handleLogout = () => {
        sessionStorage.removeItem('auth-token');
        sessionStorage.removeItem('name');
        sessionStorage.removeItem('email');

        navigate('/app/login', { replace: true });
    };

    return (
        <nav className="navbar navbar-light bg-light px-3">
            <Link className="navbar-brand" to="/">
                GiftLink
            </Link>

            <div className="d-flex flex-wrap align-items-center gap-3">
                <Link className="nav-link" to="/">
                    Home
                </Link>

                <Link className="nav-link" to="/app">
                    Gifts
                </Link>

                <Link className="nav-link" to="/app/search">
                    Search
                </Link>

                {isLoggedIn ? (
                    <>
                        <span className="text-success">
                            Welcome, {userName}
                        </span>

                        <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={handleLogout}
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link className="nav-link" to="/app/register">
                            Register
                        </Link>

                        <Link className="nav-link" to="/app/login">
                            Login
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
}
