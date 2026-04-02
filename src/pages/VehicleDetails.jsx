import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { Phone, User, Tag, Palette, Calendar, MapPin, CheckCircle, ChevronLeft, ChevronRight, Image as ImageIcon, MessageSquare, Mail } from 'lucide-react';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import './VehicleDetails.css';

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&q=80&w=800';

const VehicleDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [vehicle, setVehicle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    useEffect(() => {
        const fetchVehicle = async () => {
            try {
                const docRef = doc(db, 'cars', id);
                const snap = await getDoc(docRef);
                if (snap.exists()) {
                    setVehicle({ _id: snap.id, ...snap.data() });
                } else {
                    navigate('/'); // Global fallback since type isn't passed anymore
                }
            } catch (err) {
                console.error('Error fetching vehicle:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchVehicle();
    }, [id]);

    if (loading) return <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>Loading vehicle details...</div>;
    if (!vehicle) return null;

    const isOwner = user && vehicle.userId === user.uid;
    const imagesArray = vehicle.imageUrls || vehicle.images || (vehicle.image ? [vehicle.image] : []);
    const validImages = imagesArray.filter(url => url) || [];
    const mainImageSrc = validImages.length > 0 ? validImages[0] : DEFAULT_IMAGE;

    return (
        <div className="vehicle-details-page">
            <div className="container details-wrapper">
                <button className="back-btn" onClick={() => navigate(-1)} style={{ marginBottom: '20px' }}>
                    ← Back
                </button>

                {/* 1. Main Image */}
                <div className="main-image-container glass" style={{ position: 'relative' }}>
                    <img
                        src={validImages[currentImageIndex] || DEFAULT_IMAGE}
                        alt={vehicle.carName || vehicle.name || vehicle.title}
                        className="featured-image"
                        id="mainVehicleImage"
                        onError={e => {
                            if (e.target.src !== DEFAULT_IMAGE) {
                                e.target.src = DEFAULT_IMAGE;
                            }
                        }}
                    />
                    {validImages.length > 1 && (
                        <>
                            <button className="slider-btn prev" style={{ position: 'absolute', top: '50%', left: '16px', transform: 'translateY(-50%)' }} onClick={() => setCurrentImageIndex(prev => prev === 0 ? validImages.length - 1 : prev - 1)}>
                                <ChevronLeft size={24} />
                            </button>
                            <button className="slider-btn next" style={{ position: 'absolute', top: '50%', right: '16px', transform: 'translateY(-50%)' }} onClick={() => setCurrentImageIndex(prev => (prev + 1) % validImages.length)}>
                                <ChevronRight size={24} />
                            </button>
                            <div className="slider-counter" style={{ position: 'absolute', bottom: '16px', right: '16px', background: 'rgba(0,0,0,0.6)', padding: '6px 14px', borderRadius: '20px', color: 'white', display: 'flex', alignItems: 'center', gap: '8px', zIndex: 10 }}>
                                <ImageIcon size={14} /> {currentImageIndex + 1}/{validImages.length}
                            </div>
                        </>
                    )}
                </div>

                {/* 1.1 Thumbnails */}
                {validImages.length > 1 && (
                    <div className="gallery-scroll" style={{ marginBottom: '24px' }}>
                        {validImages.map((url, idx) => (
                            <img 
                                key={idx}
                                src={url} 
                                alt={`Gallery view ${idx + 1}`} 
                                className={`gallery-thumb ${idx === currentImageIndex ? 'active-thumb' : ''}`}
                                onClick={() => setCurrentImageIndex(idx)}
                                onError={(e) => { e.target.style.display = 'none'; }}
                                style={{ border: idx === currentImageIndex ? '2px solid var(--brand-primary)' : '2px solid transparent' }}
                            />
                        ))}
                    </div>
                )}

                {/* 2. Car Details */}
                <div className="details-section glass">
                    <h1 className="details-title">{vehicle.carName || vehicle.name || vehicle.title}</h1>
                    <div className="details-price text-gradient">
                        ₹{Number(vehicle.price).toLocaleString('en-IN')}
                    </div>
                    
                    <div className="specs-grid">
                        {vehicle.fuelType && (
                            <div className="spec-item">
                                <Tag size={20} className="text-muted" />
                                <div><div className="spec-label">Fuel Type</div><div className="spec-value">{vehicle.fuelType}</div></div>
                            </div>
                        )}
                        {vehicle.year && (
                            <div className="spec-item">
                                <Calendar size={20} className="text-muted" />
                                <div><div className="spec-label">Year</div><div className="spec-value">{vehicle.year}</div></div>
                            </div>
                        )}
                        {vehicle.color && (
                            <div className="spec-item">
                                <Palette size={20} className="text-muted" />
                                <div><div className="spec-label">Color</div><div className="spec-value">{vehicle.color}</div></div>
                            </div>
                        )}
                        {vehicle.kmDriven && (
                            <div className="spec-item">
                                <CheckCircle size={20} className="text-muted" />
                                <div><div className="spec-label">KM Driven</div><div className="spec-value">{vehicle.kmDriven.toLocaleString()} km</div></div>
                            </div>
                        )}
                        {vehicle.transmission && (
                            <div className="spec-item">
                                <CheckCircle size={20} className="text-muted" />
                                <div><div className="spec-label">Transmission</div><div className="spec-value">{vehicle.transmission}</div></div>
                            </div>
                        )}
                        {vehicle.ownerType && (
                            <div className="spec-item">
                                <User size={20} className="text-muted" />
                                <div><div className="spec-label">Owner Type</div><div className="spec-value">{vehicle.ownerType}</div></div>
                            </div>
                        )}
                        {(vehicle.city || vehicle.location) && (
                            <div className="spec-item">
                                <MapPin size={20} className="text-muted" />
                                <div>
                                    <div className="spec-label">Location</div>
                                    <div className="spec-value">
                                        {vehicle.city && vehicle.state 
                                            ? `${vehicle.city}, ${vehicle.state}${vehicle.pincode ? ` - ${vehicle.pincode}` : ''}`
                                            : vehicle.location}
                                    </div>
                                </div>
                            </div>
                        )}
                        {vehicle.mileage && (
                            <div className="spec-item">
                                <CheckCircle size={20} className="text-muted" />
                                <div><div className="spec-label">Mileage</div><div className="spec-value">{vehicle.mileage} kmpl</div></div>
                            </div>
                        )}
                        {vehicle.engine && (
                            <div className="spec-item">
                                <CheckCircle size={20} className="text-muted" />
                                <div><div className="spec-label">Engine</div><div className="spec-value">{vehicle.engine} cc</div></div>
                            </div>
                        )}
                    </div>
                    
                    {vehicle.description && (
                        <div style={{ marginTop: '24px' }}>
                            <h3 style={{ marginBottom: '8px' }}>Description</h3>
                            <p className="text-muted" style={{ lineHeight: '1.6' }}>{vehicle.description}</p>
                        </div>
                    )}
                </div>

                {/* 3. Owner Details */}
                <div className="details-section glass">
                    <h3 style={{ marginBottom: '20px' }}>Owner Details</h3>
                    <div className="owner-header" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div className="owner-avatar">
                            {(vehicle.ownerName || vehicle.sellerName || 'O')[0].toUpperCase()}
                        </div>
                        <div>
                            <div className="owner-name" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{vehicle.ownerName || vehicle.sellerName || 'Owner'}</div>
                            {(vehicle.contactNumber || vehicle.contact) && (
                                <div className="owner-contact text-muted" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                                    <Phone size={14} /> {vehicle.contactNumber || vehicle.contact}
                                </div>
                            )}
                            {vehicle.ownerEmail && (
                                <div className="owner-contact text-muted" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                                    <Mail size={14} /> {vehicle.ownerEmail}
                                </div>
                            )}
                        </div>
                    </div>
                    
                    {!isOwner && (vehicle.contactNumber || vehicle.contact) && (
                        <div style={{ marginTop: '20px' }}>
                            <Button variant="outline" fullWidth style={{ color: '#25D366', borderColor: '#25D366', padding: '12px' }} onClick={() => {
                                if (!user) {
                                    navigate('/login');
                                } else {
                                    window.open(`https://wa.me/${(vehicle.contactNumber || vehicle.contact).replace(/\D/g, '')}?text=Hello,%20I%20am%20interested%20in%20your%20car%20${encodeURIComponent(vehicle.carName || vehicle.name || vehicle.title)}`, '_blank');
                                }
                            }}>
                                <MessageSquare size={18} /> WhatsApp Message
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VehicleDetails;
