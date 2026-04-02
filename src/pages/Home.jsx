import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Shield, Zap, Clock } from 'lucide-react';
import { collection, getDocs, query, where, limit, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import ImageSlider from '../components/ui/ImageSlider';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchCategory, setSearchCategory] = useState('');
    const [activeTab, setActiveTab] = useState('cars');
    const [featuredCars, setFeaturedCars] = useState([]);
    const [featuredBikes, setFeaturedBikes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchVehicles = async () => {
            try {
                // Fetch from Firestore 'cars' collection
                const q = query(collection(db, 'cars'), limit(6));
                const snap = await getDocs(q);
                const all = snap.docs.map(d => ({ _id: d.id, ...d.data() }));
                setFeaturedCars(all.filter(v => v.vehicleType === 'car').slice(0, 3));
                setFeaturedBikes(all.filter(v => v.vehicleType === 'bike').slice(0, 3));
            } catch (error) {
                console.error('Error fetching vehicles:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchVehicles();
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchCategory === 'bikes') {
            navigate(`/bikes?search=${encodeURIComponent(searchQuery)}`);
        } else if (searchCategory === 'cars') {
            navigate(`/cars?search=${encodeURIComponent(searchQuery)}`);
        } else {
            navigate(`/search?search=${encodeURIComponent(searchQuery)}`);
        }
    };

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section style={{
                position: 'relative',
                minHeight: '88vh',
                backgroundImage: "url('https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&q=80&w=2000')",
                backgroundSize: 'cover',
                backgroundPosition: 'center 40%',
                display: 'flex',
                alignItems: 'center',
            }}>
                {/* Dark overlay */}
                <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'linear-gradient(to bottom, rgba(0,0,20,0.82) 0%, rgba(0,0,20,0.72) 70%, rgba(0,0,20,0.85) 100%)',
                    zIndex: 1,
                }} />

                {/* Content */}
                <div className="container" style={{ position: 'relative', zIndex: 2, width: '100%' }}>
                    <div style={{ maxWidth: '780px', display: 'flex', flexDirection: 'column', gap: '0' }}>

                        {/* Subtitle badge */}
                        <span style={{
                            color: '#93c5fd',
                            fontSize: '0.9rem',
                            fontWeight: 700,
                            letterSpacing: '0.18em',
                            textTransform: 'uppercase',
                            marginBottom: '1rem',
                            display: 'block',
                        }}>
                            India's Premium Vehicle Marketplace
                        </span>

                        {/* Title */}
                        <h1 style={{
                            color: '#ffffff',
                            fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
                            fontWeight: 800,
                            fontFamily: "'Outfit', sans-serif",
                            lineHeight: 1.1,
                            marginBottom: '1.25rem',
                            letterSpacing: '-0.02em',
                        }}>
                            Find Your Dream <span style={{ color: '#3b82f6' }}>Ride</span> Today
                        </h1>

                        {/* Description */}
                        <p style={{
                            color: 'rgba(255,255,255,0.82)',
                            fontSize: '1.1rem',
                            lineHeight: 1.65,
                            marginBottom: '2.5rem',
                            maxWidth: '560px',
                        }}>
                            Discover exclusive cars and premium motorcycles. Buy or sell with confidence.
                        </p>

                        {/* Search bar */}
                        <div style={{
                            background: 'rgba(255,255,255,0.1)',
                            backdropFilter: 'blur(12px)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            borderRadius: '16px',
                            padding: '1rem',
                            marginBottom: '2.5rem',
                        }}>
                            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', alignItems: 'stretch' }}>
                                <div style={{
                                    display: 'flex',
                                    flex: 1,
                                    background: '#fff',
                                    borderRadius: '10px',
                                    overflow: 'hidden',
                                }}>
                                    <Input
                                        placeholder="Search by City, State or Pincode..."
                                        icon={<Search size={20} />}
                                        className="search-input"
                                        fullWidth={false}
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        style={{ flex: 2, border: 'none', boxShadow: 'none', background: 'transparent' }}
                                    />
                                    <select className="search-select" value={searchCategory} onChange={(e) => setSearchCategory(e.target.value)} style={{ borderLeft: '1px solid #e5e7eb', background: 'transparent', color: '#111' }}>
                                        <option value="">All Types</option>
                                        <option value="cars">Cars</option>
                                        <option value="bikes">Bikes</option>
                                    </select>
                                </div>
                                <Button size="lg" variant="gradient" type="submit">Search</Button>
                            </form>
                        </div>

                        {/* Stats */}
                        <div style={{ display: 'flex', gap: '3rem' }}>
                            {[['5k+', 'Premium Vehicles'], ['10k+', 'Happy Customers'], ['99%', 'Satisfaction Rate']].map(([val, label]) => (
                                <div key={label}>
                                    <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#ffffff', fontFamily: "'Outfit', sans-serif" }}>{val}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</div>
                                </div>
                            ))}
                        </div>

                    </div>
                </div>
            </section>

            {/* Featured Vehicles Section */}
            <section className="featured-section">
                <div className="container">
                    <div className="section-header text-center">
                        <h2>Featured Vehicles</h2>
                        <p className="text-muted">Explore our handpicked selection of premium cars and bikes.</p>
                    </div>

                    {loading ? (
                        <div className="text-center" style={{ padding: '40px 0' }}>Loading featured vehicles...</div>
                    ) : (
                        <>
                            <div className="custom-tabs">
                                <button className={`tab-btn ${activeTab === 'cars' ? 'active' : ''}`} onClick={() => setActiveTab('cars')}>
                                    Luxury Cars
                                </button>
                                <button className={`tab-btn ${activeTab === 'bikes' ? 'active' : ''}`} onClick={() => setActiveTab('bikes')}>
                                    Superbikes
                                </button>
                            </div>

                            <div className="listings-grid mt-6 animate-slide-up">
                                {activeTab === 'cars' && featuredCars.map(car => (
                                    <Card key={car._id} className="vehicle-card hover-lift" onClick={() => navigate(`/cars/${car._id}`)}>
                                        <div className="card-image">
                                            <ImageSlider images={car.imageUrls || car.images || (car.image ? [car.image] : [])} alt={car.carName || car.name || car.title} />
                                            {car.status === 'sold' && <div className="card-badge bg-danger">Sold</div>}
                                        </div>
                                        <div className="card-content">
                                            <div className="flex-between mb-2">
                                                <span className="text-muted text-sm">{car.year}</span>
                                                <span className="text-gradient font-bold">₹{Number(car.price).toLocaleString('en-IN')}</span>
                                            </div>
                                            <h3 className="card-title">{car.carName || car.name || car.title}</h3>
                                            <div className="card-specs text-sm text-muted mb-4">
                                                <span>{car.color}</span> · <span>{car.fuelType}</span>
                                            </div>
                                            <Button variant="outline" fullWidth>View Details</Button>
                                        </div>
                                </Card>
                                ))}

                                {activeTab === 'bikes' && featuredBikes.map(bike => (
                                    <Card key={bike._id} className="vehicle-card hover-lift" onClick={() => navigate(`/bikes/${bike._id}`)}>
                                        <div className="card-image">
                                            <ImageSlider images={bike.imageUrls || bike.images || (bike.image ? [bike.image] : [])} alt={bike.carName || bike.name || bike.title} />
                                        </div>
                                        <div className="card-content">
                                            <div className="flex-between mb-2">
                                                <span className="text-muted text-sm">{bike.year}</span>
                                                <span className="text-gradient font-bold">₹{Number(bike.price).toLocaleString('en-IN')}</span>
                                            </div>
                                            <h3 className="card-title">{bike.carName || bike.name || bike.title}</h3>
                                            <div className="card-specs text-sm text-muted mb-4">
                                                <span>{bike.color}</span>
                                            </div>
                                            <Button variant="outline" fullWidth>View Details</Button>
                                        </div>
                                </Card>
                                ))}
                            </div>

                            {activeTab === 'cars' && featuredCars.length === 0 && (
                                <div className="empty-state">
                                    <p className="text-center text-muted">No cars listed yet. <button className="switch-btn" onClick={() => navigate('/dashboard')}>Be the first to list!</button></p>
                                </div>
                            )}
                            {activeTab === 'bikes' && featuredBikes.length === 0 && (
                                <div className="empty-state">
                                    <p className="text-center text-muted">No bikes listed yet. <button className="switch-btn" onClick={() => navigate('/dashboard')}>Be the first to list!</button></p>
                                </div>
                            )}
                        </>
                    )}

                    <div className="text-center mt-8">
                        <Button variant="gradient" size="lg" onClick={() => navigate('/cars')}>Browse All Cars</Button>
                        <Button variant="outline" size="lg" style={{ marginLeft: '16px' }} onClick={() => navigate('/bikes')}>Browse All Bikes</Button>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="features-section">
                <div className="container">
                    <div className="features-grid">
                        <div className="feature-item animate-slide-up stagger-1">
                            <div className="feature-icon-wrap"><Shield size={32} /></div>
                            <h3>Verified Listings</h3>
                            <p>Every vehicle is thoroughly inspected and verified for your peace of mind.</p>
                        </div>
                        <div className="feature-item animate-slide-up stagger-2">
                            <div className="feature-icon-wrap"><Zap size={32} /></div>
                            <h3>Instant Valuation</h3>
                            <p>Get an accurate, market-based valuation for your vehicle in minutes.</p>
                        </div>
                        <div className="feature-item animate-slide-up stagger-3">
                            <div className="feature-icon-wrap"><Clock size={32} /></div>
                            <h3>24/7 Support</h3>
                            <p>Our dedicated team is always ready to assist you with your queries.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-box glass">
                        <h2>Ready to find your perfect match?</h2>
                        <p>Join thousands of satisfied users who found their dream vehicles through AutoElite.</p>
                        <div className="cta-buttons">
                            {!user && <Button size="lg" variant="gradient" onClick={() => navigate('/login')}>Create Account</Button>}
                            <Button size="lg" variant="outline" className="btn-white-outline" onClick={() => navigate('/cars')}>Browse Inventory</Button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
