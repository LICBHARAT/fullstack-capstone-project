import React from 'react';
import { useAppContext } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
    const navigate = useNavigate();
    const { isLoggedIn, setIsLoggedIn, userName, setUserName } = useAppContext();

    const handleLogout = () => {
        sessionStorage.removeItem('auth-token');
        sessionStorage.removeItem('name');
        sessionStorage.removeItem('email');

        setIsLoggedIn(false);
        setUserName('');
        navigate('/app', { replace: true });
    };

    return (
        <nav className="navbar navbar-light bg-light px-3">
            <Link className="navbar-brand" to="/">
                GiftLink
            </Link>

            <div className="d-flex flex-wrap align-items-center gap-3">
                <a className="nav-link" href="/home.html">
                    Home
                </a>

                <Link className="nav-link" to="/app">
                    Gifts
                </Link>

                <Link className="nav-link" to="/app/search">
                    Search
                </Link>

                {isLoggedIn ? (
                    <>
                        <Link className="nav-link" to="/app/profile">
                            My Profile
                        </Link>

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
