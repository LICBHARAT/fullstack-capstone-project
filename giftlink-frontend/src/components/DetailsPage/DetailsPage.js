import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { urlConfig } from '../../config';
import './DetailsPage.css';

function DetailsPage() {
    const navigate = useNavigate();
    const { productId } = useParams();
    const [gift, setGift] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        window.scrollTo(0, 0);

        if (!sessionStorage.getItem('auth-token')) {
            navigate('/app/login', {
                replace: true,
                state: { from: `/app/details/${productId}` }
            });
            return;
        }

        const controller = new AbortController();
        setLoading(true);
        setError(null);
        setGift(null);

        fetch(
            `${urlConfig.backendUrl}/api/gifts/${encodeURIComponent(productId)}`,
            { signal: controller.signal }
        )
            .then(response => {
                if (!response.ok) {
                    throw new Error(
                        response.status === 404
                            ? 'Gift not found'
                            : `HTTP error: ${response.status}`
                    );
                }
                return response.json();
            })
            .then(setGift)
            .catch(error => {
                if (error.name !== 'AbortError') {
                    setError(error.message);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [productId, navigate]);

    const handleBackClick = () => {
        if (window.history.state?.idx > 0) {
            navigate(-1);
        } else {
            navigate('/app');
        }
    };

    const comments = [
        { author: 'John Doe', comment: 'I would like this!' },
        { author: 'Jane Smith', comment: 'Just DMed you.' },
        { author: 'Alice Johnson', comment: "I will take it if it's still available." },
        { author: 'Mike Brown', comment: 'This is a good one!' },
        { author: 'Sarah Wilson', comment: 'My family can use one. DM me if it is still available. Thank you!' }
    ];

    if (loading) return <div>Loading...</div>;
    if (error) return <div className="alert alert-danger">{error}</div>;
    if (!gift) return <div>Gift not found</div>;

    return (
        <div className="container mt-5 gift-details-page">
            <button className="btn btn-secondary mb-3"
                onClick={handleBackClick}>Back</button>

            <div className="card product-details-card">
                <div className="card-header text-white">
                    <h2 className="details-title">{gift.name}</h2>
                </div>

                <div className="card-body">
                    <div className="image-placeholder-large">
                        {gift.image ? (
                            <img src={gift.image} alt={gift.name}
                                className="product-image-large" />
                        ) : (
                            <div className="no-image-available-large">
                                No Image Available
                            </div>
                        )}
                    </div>

                    <p><strong>Category:</strong> {gift.category}</p>
                    <p><strong>Condition:</strong> {gift.condition}</p>
                    <p><strong>Date Added:</strong> {new Date(gift.date_added * 1000).toLocaleDateString()}</p>
                    <p><strong>Age (Years):</strong> {gift.age_years}</p>
                    <p><strong>Description:</strong> {gift.description}</p>
                </div>
            </div>

            <div className="comments-section mt-4">
                <h3>Comments</h3>
                {comments.map((comment, index) => (
                    <div key={index} className="card mb-3">
                        <div className="card-body">
                            <p className="comment-author">
                                <strong>{comment.author}:</strong>
                            </p>
                            <p className="comment-text">{comment.comment}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default DetailsPage;
