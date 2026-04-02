import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Filter, Phone } from 'lucide-react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import ImageSlider from '../components/ui/ImageSlider';
import './Listings.css';

const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'];
const TRANSMISSIONS = ['Manual', 'Automatic'];
const OWNER_TYPES = ['1st Owner', '2nd Owner', '3rd or More Owners'];
const COLORS = ['White', 'Black', 'Silver', 'Red', 'Blue', 'Grey', 'Other'];

const Cars = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState(searchParams.get('search') || '');
    const [selectedColor, setSelectedColor] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [minYear, setMinYear] = useState('');
    const [maxKm, setMaxKm] = useState('');
    const [fuelType, setFuelType] = useState('');
    const [transmission, setTransmission] = useState('');
    const [ownerType, setOwnerType] = useState('');

    useEffect(() => {
        const fetchCars = async () => {
            try {
                const q = query(collection(db, 'cars'));
                const snap = await getDocs(q);
                const all = snap.docs.map(d => ({ _id: d.id, ...d.data() }));
                // Filter for car type (also show listings without vehicleType set as cars)
                setCars(all.filter(v => !v.vehicleType || v.vehicleType === 'car'));
            } catch (err) {
                console.error('Error fetching cars:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchCars();
    }, []);

    const filtered = cars.filter(car => {
        const searchLower = search.toLowerCase().trim();
        const searchMatch = !search || 
            (car.carName || car.name || car.title || '').toLowerCase().includes(searchLower) ||
            (car.city || car.location || '').toLowerCase().includes(searchLower) ||
            (car.state || '').toLowerCase().includes(searchLower) ||
            (car.pincode ? String(car.pincode) : '').includes(searchLower);
        
        const colorMatch = !selectedColor || car.color === selectedColor;
        const minPriceMatch = !minPrice || Number(car.price) >= Number(minPrice);
        const maxPriceMatch = !maxPrice || Number(car.price) <= Number(maxPrice);
        const fuelMatch = !fuelType || car.fuelType === fuelType;
        const transmissionMatch = !transmission || car.transmission === transmission;
        const ownerMatch = !ownerType || car.ownerType === ownerType;
        const yearMatch = !minYear || Number(car.year) >= Number(minYear);
        const kmMatch = !maxKm || Number(car.kmDriven) <= Number(maxKm);

        return searchMatch && colorMatch && minPriceMatch && maxPriceMatch && fuelMatch && transmissionMatch && ownerMatch && yearMatch && kmMatch;
    });

    return (
        <div className="listings-page">
            <div className="listings-header">
                <div className="container">
                    <h1 className="page-title">Browse <span className="text-gradient">Cars</span></h1>
                    <p className="text-muted">{filtered.length} vehicles available</p>
                </div>
            </div>

            <div className="container listings-layout">
                {/* Sidebar Filters */}
                <aside className="filters-sidebar glass">
                    <div className="filter-header">
                        <Filter size={18} />
                        <h3>Filters</h3>
                    </div>

                    <div className="filter-group">
                        <label>Search</label>
                        <Input
                            placeholder="Search by City, State, or Pincode..."
                            icon={<Search size={16} />}
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            fullWidth
                        />
                    </div>

                    <div className="filter-group">
                        <label>Price Range (₹)</label>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <Input type="number" placeholder="Min" value={minPrice} onChange={e => setMinPrice(e.target.value)} fullWidth />
                            <Input type="number" placeholder="Max" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} fullWidth />
                        </div>
                    </div>

                    <div className="filter-group">
                        <label>Min Year</label>
                        <Input type="number" placeholder="e.g. 2015" value={minYear} onChange={e => setMinYear(e.target.value)} fullWidth />
                    </div>

                    <div className="filter-group">
                        <label>Max KM Driven</label>
                        <Input type="number" placeholder="e.g. 50000" value={maxKm} onChange={e => setMaxKm(e.target.value)} fullWidth />
                    </div>

                    <div className="filter-group">
                        <label>Fuel Type</label>
                        <select className="form-select" value={fuelType} onChange={e => setFuelType(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
                            <option value="">Any</option>
                            {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Transmission</label>
                        <select className="form-select" value={transmission} onChange={e => setTransmission(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
                            <option value="">Any</option>
                            {TRANSMISSIONS.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Owner Type</label>
                        <select className="form-select" value={ownerType} onChange={e => setOwnerType(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
                            <option value="">Any</option>
                            {OWNER_TYPES.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Color</label>
                        <select className="form-select" value={selectedColor} onChange={e => setSelectedColor(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
                            <option value="">Any</option>
                            {COLORS.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <Button variant="outline" fullWidth onClick={() => { setSearch(''); setSelectedColor(''); setMinPrice(''); setMaxPrice(''); setMinYear(''); setMaxKm(''); setFuelType(''); setTransmission(''); setOwnerType(''); }}>
                        Reset Filters
                    </Button>
                </aside>

                {/* Listings Grid */}
                <main className="listings-main">
                    {loading ? (
                        <div className="text-center" style={{ padding: '60px 0' }}>Loading cars...</div>
                    ) : filtered.length === 0 ? (
                        <div className="text-center" style={{ padding: '60px 0' }}>
                            <p className="text-muted">No cars found in this location or matching your filters.</p>
                            <Button variant="outline" onClick={() => navigate('/dashboard')} style={{ marginTop: '16px' }}>
                                List Your Car
                            </Button>
                        </div>
                    ) : (
                        <div className="listings-grid">
                            {filtered.map(car => (
                                <Card key={car._id} className="vehicle-card hover-lift" onClick={() => navigate(`/cars/${car._id}`)}>
                                    <div className="card-image">
                                        <ImageSlider images={car.imageUrls || car.images || (car.image ? [car.image] : [])} alt={car.carName || car.name || car.title} />
                                    </div>
                                    <div className="card-content">
                                        <div className="flex-between mb-2">
                                            <span className="text-muted text-sm">{car.city && car.state ? `${car.city}, ${car.state}` : car.color}</span>
                                            <span className="text-gradient font-bold">₹{Number(car.price).toLocaleString('en-IN')}</span>
                                        </div>
                                        <h3 className="card-title">{car.carName || car.name || car.title}</h3>
                                        {(car.contactNumber || car.contact) && (
                                            <div className="card-specs text-sm text-muted mb-2">
                                                <Phone size={12} /> {car.contactNumber || car.contact}
                                            </div>
                                        )}
                                        <Button variant="outline" fullWidth onClick={e => { e.stopPropagation(); navigate(`/cars/${car._id}`); }}>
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

export default Cars;
