import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { urlConfig } from '../../config';
import { useAppContext } from '../../context/AuthContext';
import './Profile.css';

function Profile() {
    const navigate = useNavigate();
    const { setIsLoggedIn, setUserName } = useAppContext();

    const [name, setName] = useState(
        sessionStorage.getItem('name') || ''
    );
    const [email] = useState(
        sessionStorage.getItem('email') || ''
    );
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false), [editMode, setEditMode] = useState(false);

    useEffect(() => {
        if (!sessionStorage.getItem('auth-token')) {
            navigate('/app/login', { replace: true });
        }
    }, [navigate]);

    const handleUpdate = async (event) => {
        event.preventDefault();
        setMessage('');
        setError('');
        setLoading(true);

        try {
            const response = await fetch(
                `${urlConfig.backendUrl}/api/auth/update`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Email': email,
                        'Authorization': `Bearer ${sessionStorage.getItem('auth-token')}`
                    },
                    body: JSON.stringify({ name })
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                sessionStorage.removeItem('auth-token');
                sessionStorage.removeItem('name');
                sessionStorage.removeItem('email');
                setIsLoggedIn(false);
                setUserName('');

                navigate('/app/login', {
                    replace: true,
                    state: {
                        message: 'Session expired. Please log in again.'
                    }
                });
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || 'Update failed');
            }

            sessionStorage.setItem('name', data.name);
            setEditMode(false);
            if (data.authtoken) sessionStorage.setItem("auth-token", data.authtoken);
            setName(data.name);
            setMessage(data.message);
            setUserName(data.name);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mt-5">
            <div className="profile-card">
                <h2 className="mb-4">My Profile</h2>

                {message && (
                    <div className="alert alert-success">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                <form onSubmit={handleUpdate}>
                    <label htmlFor="profile-name">Full Name</label>
                    <input
                        id="profile-name"
                        className="form-control mb-3"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        maxLength={100} readOnly={editMode === false || loading}
                        required
                    />

                    <label htmlFor="profile-email">Email</label>
                    <input
                        id="profile-email"
                        type="email"
                        className="form-control mb-3"
                        value={email}
                        disabled
                    />

                    {editMode === false && <button type="button" className="btn btn-primary w-100" onClick={() => setEditMode(true)}>Edit</button>}
                    <button
                        type="submit"
                        hidden={editMode === false}
                        className="btn btn-primary w-100"
                        disabled={loading}
                    >
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                    {editMode && <button type="button" className="btn btn-secondary w-100 mt-2" disabled={loading} onClick={() => { setName(sessionStorage.getItem("name") || ""); setEditMode(false); setError(""); }}>Cancel</button>}
                </form>
            </div>
        </div>
    );
}

export default Profile;
