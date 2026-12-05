import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { urlConfig } from '../../config';

function MainPage() {
    const [gifts, setGifts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchGifts = async () => {
            try {
                const response = await fetch(
                    `${urlConfig.backendUrl}/api/gifts`
                );

                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`);
                }

                const data = await response.json();
                setGifts(data);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchGifts();
    }, []);

    const goToDetailsPage = (productId) => {
        navigate(`/app/details/${productId}`);
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return 'Not available';

        const value = typeof timestamp === 'number' &&
            timestamp < 1000000000000
            ? timestamp * 1000 : timestamp;

        const date = new Date(value);

        return isNaN(date.getTime())
            ? 'Not available'
            : date.toLocaleDateString();
    };

    if (loading) return <div className="container mt-5">Loading gifts...</div>;

    if (error) return <div className="alert alert-danger">{error}</div>;

    return (
        <div className="container mt-5">
            <h2 className="mb-4">Available Gifts</h2>

            {gifts.length === 0 && <p>No gifts available.</p>}

            <div className="row">
                {gifts.map((gift) => (
                    <div key={gift.id ?? gift._id}
                         className="col-md-4 mb-4">

                        <div className="card h-100 product-card">

                            {gift.image ? (
                                <img
                                    src={gift.image}
                                    alt={gift.name}
                                    className="card-img-top"
                                    style={{height: '200px', objectFit: 'contain'}}
                                />
                            ) : (
                                <div className="p-5 text-center bg-light">
                                    No Image Available
                                </div>
                            )}

                            <div className="card-body">
                                <h5 className="card-title">{gift.name}</h5>

                                <p>Category: {gift.category}</p>

                                <p className={gift.condition === 'New'
                                    ? 'text-success' : 'text-warning'}>
                                    Condition: {gift.condition}
                                </p>

                                <p>Age: {gift.age_years} years</p>

                                <p>Date Added: {formatDate(gift.date_added)}</p>

                                <button
                                    onClick={() => goToDetailsPage(gift.id ?? gift._id)}
                                    className="btn btn-primary"
                                >
                                    View Details
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default MainPage;
