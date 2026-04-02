import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, MapPin, Phone } from 'lucide-react';
import { collection, getDocs, query, or, where } from 'firebase/firestore';
import { db } from '../firebase';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import ImageSlider from '../components/ui/ImageSlider';
import './Listings.css'; // Inheriting the standard grid layout

const SearchResults = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState(searchParams.get('search') || '');

    // Standalone re-trigger handler for this specific page
    const handleSearch = (e) => {
        e.preventDefault();
        navigate(`/search?search=${encodeURIComponent(search)}`);
    };

    useEffect(() => {
        const fetchCombinedResults = async () => {
            setLoading(true);
            try {
                const searchLower = search.toLowerCase().trim();
                const pincodeVal = !isNaN(Number(search)) && search.trim() !== '' ? Number(search) : -1;

                if (!searchLower) {
                    setVehicles([]);
                    setLoading(false);
                    return;
                }

                // FULL FIREBASE PULL (Fallback memory filter methodology)
                const snap = await getDocs(collection(db, 'cars'));

                const allFiltered = snap.docs.reduce((acc, d) => {
                    const data = d.data();
                    
                    // Fuzzy match evaluation
                    const match = (data.carName || data.name || data.title || '').toLowerCase().includes(searchLower) ||
                                  (data.city || data.location || '').toLowerCase().includes(searchLower) ||
                                  (data.state || '').toLowerCase().includes(searchLower) ||
                                  (data.pincode ? String(data.pincode) : '').includes(searchLower);

                    if (match) {
                        const isBike = data.vehicleType === 'bike';
                        acc.push({ 
                            _id: d.id, 
                            _categoryLabel: isBike ? 'Bike' : 'Car',
                            _linkPath: isBike ? '/bikes' : '/cars',
                            ...data 
                        });
                    }
                    return acc;
                }, []);

                setVehicles(allFiltered);
            } catch (err) {
                console.error('Error fetching search results:', err);
                // Graceful fallback if composite/index error occurs
            } finally {
                setLoading(false);
            }
        };

        fetchCombinedResults();
    }, [searchParams]);

    return (
        <div className="listings-page">
            <div className="listings-header">
                <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                    <h1 className="page-title">Global <span className="text-gradient">Search</span></h1>
                    <p className="text-muted">Found {vehicles.length} vehicle(s) for "{searchParams.get('search')}"</p>
                    
                    <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', marginTop: '24px', width: '100%', maxWidth: '600px' }}>
                        <Input
                            placeholder="Search by City, State, or Pincode..."
                            icon={<Search size={20} />}
                            className="search-input"
                            fullWidth
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <Button type="submit" variant="gradient">Refresh</Button>
                    </form>
                </div>
            </div>

            <div className="container listings-layout" style={{ gridTemplateColumns: '1fr', padding: '40px 20px' }}>
                <main className="listings-main">
                    {loading ? (
                        <div className="text-center" style={{ padding: '60px 0' }}>Searching across all categories...</div>
                    ) : vehicles.length === 0 ? (
                        <div className="text-center" style={{ padding: '60px 0' }}>
                            <p className="text-muted" style={{ fontSize: '1.2rem' }}>No vehicles found in this location.</p>
                            <Button variant="outline" onClick={() => navigate('/dashboard')} style={{ marginTop: '20px' }}>
                                Add Your Listing
                            </Button>
                        </div>
                    ) : (
                        <div className="listings-grid">
                            {vehicles.map(vehicle => (
                                <Card key={vehicle._id} className="vehicle-card hover-lift" onClick={() => navigate(`${vehicle._linkPath}/${vehicle._id}`)}>
                                    <div className="card-image" style={{ position: 'relative' }}>
                                        <ImageSlider images={vehicle.imageUrls || vehicle.images || (vehicle.image ? [vehicle.image] : [])} alt={vehicle.carName || vehicle.name || vehicle.title} />
                                        <span style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(0,0,0,0.7)', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', backdropFilter: 'blur(4px)', zIndex: 10 }}>
                                            {vehicle._categoryLabel}
                                        </span>
                                    </div>
                                    <div className="card-content">
                                        <div className="flex-between mb-2">
                                            <span className="text-muted text-sm" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <MapPin size={12} /> {vehicle.city && vehicle.state ? `${vehicle.city}, ${vehicle.state}` : vehicle.color}
                                            </span>
                                            <span className="text-gradient font-bold">₹{Number(vehicle.price).toLocaleString('en-IN')}</span>
                                        </div>
                                        <h3 className="card-title">{vehicle.carName || vehicle.name || vehicle.title}</h3>
                                        {(vehicle.contactNumber || vehicle.contact) && (
                                            <div className="card-specs text-sm text-muted mb-2">
                                                <Phone size={12} /> {vehicle.contactNumber || vehicle.contact}
                                            </div>
                                        )}
                                        <Button variant="outline" fullWidth onClick={e => { e.stopPropagation(); navigate(`${vehicle._linkPath}/${vehicle._id}`); }}>
                                            View Details
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default SearchResults;
