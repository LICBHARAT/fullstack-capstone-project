import React from 'react';
import { Link } from 'react-router-dom';

export default function Navbar() {
    return (
        <nav className="navbar navbar-light bg-light px-3">
            <Link className="navbar-brand" to="/">
                GiftLink
            </Link>

            <div className="d-flex flex-wrap gap-3">
                <Link className="nav-link" to="/">
                    Home
                </Link>

                <Link className="nav-link" to="/app">
                    Gifts
                </Link>

                <Link className="nav-link" to="/app/search">
                    Search
                </Link>
            </div>
        </nav>
    );
}
