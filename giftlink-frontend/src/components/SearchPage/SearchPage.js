import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { urlConfig } from '../../config';
import './SearchPage.css';

function SearchPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [category, setCategory] = useState('');
    const [condition, setCondition] = useState('');
    const [ageRange, setAgeRange] = useState(10);
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const categories = [
        'Living', 'Living Room', 'Bedroom', 'Bathroom', 'Kitchen', 'Office', 'Office Furniture'
    ];

    const conditions = ['New', 'Like New', 'Older'];

    const navigate = useNavigate();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch(
                    `${urlConfig.backendUrl}/api/gifts`
                );

                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`);
                }

                const data = await response.json();
                setSearchResults(data);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const handleSearch = async () => {
        setLoading(true);
        setError('');

        try {
            const params = new URLSearchParams();

            if (searchQuery.trim()) {
                params.set('name', searchQuery.trim());
            }

            if (category) {
                params.set('category', category);
            }

            if (condition) {
                params.set('condition', condition);
            }

            params.set('age_years', ageRange);

            const response = await fetch(
                `${urlConfig.backendUrl}/api/search?${params.toString()}`
            );

            if (!response.ok) {
                throw new Error(`HTTP error: ${response.status}`);
            }

            const data = await response.json();
            setSearchResults(data);

        } catch (error) {
            setError(error.message);
            setSearchResults([]);
        } finally {
            setLoading(false);
        }
    };

    const goToDetailsPage = (productId) => {
        navigate(`/app/details/${productId}`);
    };

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-8">

                    <h2 className="mb-4">Search Gifts</h2>

                    <div className="filter-section mb-3 p-3 border rounded">
                        <h5>Filters</h5>

                        <label htmlFor="category">Category</label>
                        <select
                            id="category"
                            className="form-select dropdown-filter"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            <option value="">All Categories</option>
                            {categories.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>

                        <label htmlFor="condition">Condition</label>
                        <select
                            id="condition"
                            className="form-select dropdown-filter"
                            value={condition}
                            onChange={(e) => setCondition(e.target.value)}
                        >
                            <option value="">All Conditions</option>
                            {conditions.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>

                        <label htmlFor="ageRange">
                            Maximum Age: {ageRange} years
                        </label>

                        <input
                            id="ageRange"
                            type="range"
                            min="0"
                            max="10"
                            value={ageRange}
                            className="form-range age-range-slider"
                            onChange={(e) =>
                                setAgeRange(Number(e.target.value))
                            }
                        />
                    </div>

                    <div className="input-group mb-4">
                        <input
                            type="text"
                            className="form-control search-input"
                            placeholder="Search for gifts..."
                            aria-label="Search for gifts"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />

                        <button
                            className="btn btn-primary search-button"
                            onClick={handleSearch}
                            disabled={loading}
                        >
                            Search
                        </button>
                    </div>

                    {loading && <p>Loading gifts...</p>}

                    {error && (
                        <div className="alert alert-danger">{error}</div>
                    )}

                    {!loading && !error &&
                        searchResults.length === 0 && (
                            <div className="alert alert-warning no-products-found" role="status">No products found.</div>
                        )
                    }

                    {!loading && !error && searchResults.map((gift) => (
                        <div
                            key={gift.id ?? gift._id}
                            className="card search-results-card mb-3"
                        >
                            {gift.image ? (
                                <img
                                    src={gift.image}
                                    alt={gift.name}
                                    className="search-result-image"
                                    loading="lazy"
                                />
                            ) : (
                                <div className="search-image-placeholder">
                                    No Image Available
                                </div>
                            )}
                            <div className="card-body">
                                <h5>{gift.name}</h5>
                                <p>Category: {gift.category}</p>
                                <p>Condition: {gift.condition}</p>
                                <p>Age: {gift.age_years} years</p>

                                <button
                                    className="btn btn-primary"
                                    onClick={() =>
                                        goToDetailsPage(gift.id ?? gift._id)
                                    }
                                >
                                    View Details
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default SearchPage;
