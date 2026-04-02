import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, List, Trash2, LogOut, User as UserIcon, Upload } from 'lucide-react';
import {
    collection, addDoc, getDocs, deleteDoc, updateDoc,
    doc, query, where, serverTimestamp
} from 'firebase/firestore';
// Removed Firebase Storage imports – using image URLs instead
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import { toast } from 'react-toastify';
import './Dashboard.css';

const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'];
const VEHICLE_TYPES = ['car', 'bike'];
const COLORS = ['White', 'Black', 'Silver', 'Red', 'Blue', 'Grey', 'Other'];

const initialForm = {
    name: '', price: '', contact: '',
    vehicleType: 'car', fuelType: 'Petrol',
    year: new Date().getFullYear(),
    kmDriven: '', transmission: 'Manual',
    ownerType: '1st Owner', city: '', state: '', pincode: '',
    color: '', mileage: '', engine: '', description: ''
};

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('listings');
    const [myListings, setMyListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [uploadingImages, setUploadingImages] = useState(false);
    const [formData, setFormData] = useState(initialForm);
    const [selectedImages, setSelectedImages] = useState([]);

    // Fetch user's own listings from Firestore
    const fetchMyListings = async () => {
        setLoading(true);
        try {
            const q = query(collection(db, 'cars'), where('userId', '==', user.uid));
            const snap = await getDocs(q);
            setMyListings(snap.docs.map(d => ({ _id: d.id, ...d.data() })));
        } catch (err) {
            console.error('Error fetching listings:', err);
            toast.error('Could not fetch listings. Check Firebase config.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) fetchMyListings();
    }, [user]);

    const handleImageSelect = (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;
        setSelectedImages(prev => [...prev, ...files]);
        // Reset the input value so the same file can be selected again
        e.target.value = null;
    };

    const removeImage = (index) => {
        setSelectedImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleMarkAsSold = async (id) => {
        try {
            await updateDoc(doc(db, 'cars', id), { status: 'sold' });
            setMyListings(prev => prev.map(l => l._id === id ? { ...l, status: 'sold' } : l));
            toast.success('Marked as Sold!');
        } catch (err) {
            toast.error('Failed to update status.');
            console.error(err);
        }
    };

    const handleMarkAsAvailable = async (id) => {
        try {
            await updateDoc(doc(db, 'cars', id), { status: 'available' });
            setMyListings(prev => prev.map(l => l._id === id ? { ...l, status: 'available' } : l));
            toast.success('Marked as Available!');
        } catch (err) {
            toast.error('Failed to update status.');
            console.error(err);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (selectedImages.length === 0) {
            toast.error('Please add at least one image.');
            return;
        }

        setSubmitting(true);
        setUploadingImages(true);
        
        const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'YOUR_CLOUD_NAME';
        const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'YOUR_UPLOAD_PRESET';
        
        const uploadedUrls = [];
        try {
            for (const file of selectedImages) {
                const uploadData = new FormData();
                uploadData.append('file', file);
                uploadData.append('upload_preset', uploadPreset);
                uploadData.append('folder', 'car_images');

                const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                    method: 'POST',
                    body: uploadData
                });
                
                if (!res.ok) throw new Error('Image upload failed');
                const data = await res.json();
                uploadedUrls.push(data.secure_url);
            }
        } catch (error) {
            console.error('Error uploading images:', error);
            toast.error('Failed to upload images. Check Cloudinary settings.');
            setSubmitting(false);
            setUploadingImages(false);
            return;
        }

        try {
            await addDoc(collection(db, 'cars'), {
                carName: formData.name,
                price: Number(formData.price),
                year: Number(formData.year),
                kmDriven: Number(formData.kmDriven),
                transmission: formData.transmission,
                ownerType: formData.ownerType,
                city: formData.city,
                city_lower: formData.city.toLowerCase(),
                state: formData.state,
                state_lower: formData.state.toLowerCase(),
                pincode: Number(formData.pincode),
                color: formData.color,
                mileage: formData.mileage,
                engine: formData.engine,
                description: formData.description,
                fuelType: formData.fuelType,
                ownerName: user.name || 'User',
                contactNumber: formData.contact,
                userId: user.uid,
                imageUrls: uploadedUrls,
                vehicleType: formData.vehicleType,
                status: 'available',
                createdAt: serverTimestamp(),
            });
            toast.success('🚗 Car posted successfully!');
            setFormData(initialForm);
            setSelectedImages([]); 
            await fetchMyListings();
            setActiveTab('listings');
        } catch (err) {
            toast.error('Failed to post car.');
            console.error('Post car error:', err);
        } finally {
            setSubmitting(false);
            setUploadingImages(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this listing permanently?')) return;
        try {
            await deleteDoc(doc(db, 'cars', id));
            setMyListings(prev => prev.filter(l => l._id !== id));
            toast.success('Listing deleted.');
        } catch (err) {
            toast.error('Failed to delete listing.');
            console.error(err);
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    return (
        <div className="dashboard-page">
            <div className="container">

                {/* Header */}
                <div className="dashboard-header animate-slide-up">
                    <div className="profile-info">
                        <div className="profile-avatar">{(user?.name || user?.email || '?').charAt(0).toUpperCase()}</div>
                        <div>
                            <h1>Welcome, {user?.name || ''}</h1>
                            <span className="user-role role-user">{user?.role || 'Member'}</span>
                        </div>
                    </div>
                    <Button variant="outline" onClick={handleLogout}>
                        <LogOut size={16} /> Logout
                    </Button>
                </div>

                {/* Tabs */}
                <div className="dashboard-tabs">
                    <button className={`dash-tab ${activeTab === 'listings' ? 'active' : ''}`} onClick={() => setActiveTab('listings')}>
                        <List size={16} /> My Listings ({myListings.length})
                    </button>
                    <button className={`dash-tab ${activeTab === 'post' ? 'active' : ''}`} onClick={() => setActiveTab('post')}>
                        <PlusCircle size={16} /> Post New Car
                    </button>
                    <button className={`dash-tab ${activeTab === 'account' ? 'active' : ''}`} onClick={() => setActiveTab('account')}>
                        <UserIcon size={16} /> Account
                    </button>
                </div>

                {/* My Listings Tab */}
                {activeTab === 'listings' && (
                    <Card className="dashboard-section">
                        <h2>My Listings</h2>
                        {loading ? (
                            <p className="text-muted">Loading...</p>
                        ) : myListings.length === 0 ? (
                            <div className="empty-state">
                                <p className="text-muted">You haven't posted any cars yet.</p>
                                <Button variant="gradient" onClick={() => setActiveTab('post')} style={{ marginTop: '16px' }}>
                                    Post Your First Car
                                </Button>
                            </div>
                        ) : (
                            <div className="listings-grid">
                                {myListings.map(listing => (
                                    <div key={listing._id} className="vehicle-card glass" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '16px', borderRadius: '12px' }}>
                                        <div style={{ position: 'relative', width: '100%', height: '180px', borderRadius: '8px', overflow: 'hidden', marginBottom: '16px' }}>
                                            <img
                                                src={listing.imageUrls?.[0] || listing.images?.[0] || listing.image || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&q=80&w=600'}
                                                alt={listing.carName || listing.name || 'Car'}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&q=80&w=600'; }}
                                            />
                                            <span style={{ position: 'absolute', top: '8px', right: '8px' }} className={`status-badge ${listing.status === 'sold' ? '' : 'active'}`}>
                                                {listing.status || 'available'}
                                            </span>
                                        </div>
                                        <h3 style={{ margin: '0 0 8px 0', fontSize: '1.2rem' }}>{listing.carName || listing.name || listing.title}</h3>
                                        <div className="text-gradient font-bold" style={{ fontSize: '1.25rem', marginBottom: '16px' }}>₹{Number(listing.price).toLocaleString('en-IN')}</div>
                                        
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: 'auto' }}>
                                            <Button variant="outline" size="sm" onClick={() => navigate(`/cars/${listing._id}`)}>View</Button>
                                            <Button variant="outline" size="sm" onClick={() => toast.info('Edit feature coming soon!')}>Edit</Button>
                                            {listing.status === 'sold' ? (
                                                <Button variant="outline" size="sm" style={{ color: '#10b981', borderColor: '#10b981' }} onClick={() => handleMarkAsAvailable(listing._id)}>Mark Available</Button>
                                            ) : (
                                                <Button variant="outline" size="sm" style={{ color: '#f59e0b', borderColor: '#f59e0b' }} onClick={() => handleMarkAsSold(listing._id)}>Mark Sold</Button>
                                            )}
                                            <Button variant="outline" size="sm" style={{ color: '#ef4444', borderColor: '#ef4444' }} onClick={() => handleDelete(listing._id)}>Delete</Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                )}

                {/* Post New Car Tab */}
                {activeTab === 'post' && (
                    <Card className="dashboard-section">
                        <h2>Post a New Car</h2>
                        <form className="post-form" onSubmit={handleSubmit}>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Vehicle Name *</label>
                                    <Input name="name" placeholder="e.g. Maruti Swift 2022" value={formData.name} onChange={handleChange} fullWidth />
                                </div>
                                <div className="form-group">
                                    <label>Price (₹) *</label>
                                    <Input name="price" type="number" placeholder="e.g. 500000" value={formData.price} onChange={handleChange} fullWidth />
                                </div>
                                <div className="form-group">
                                    <label>Contact Number *</label>
                                    <Input name="contact" placeholder="+91 9876543210" value={formData.contact} onChange={handleChange} fullWidth />
                                </div>
                                <div className="form-group">
                                    <label>Year</label>
                                    <Input name="year" type="number" value={formData.year} onChange={handleChange} fullWidth />
                                </div>
                                <div className="form-group">
                                    <label>Distance Driven (km)</label>
                                    <Input name="kmDriven" type="number" placeholder="e.g. 50000" value={formData.kmDriven} onChange={handleChange} fullWidth />
                                </div>
                                <div className="form-group">
                                    <label>Transmission</label>
                                    <select name="transmission" className="form-select" value={formData.transmission} onChange={handleChange}>
                                        <option value="Manual">Manual</option>
                                        <option value="Automatic">Automatic</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Owner Details</label>
                                    <select name="ownerType" className="form-select" value={formData.ownerType} onChange={handleChange}>
                                        <option value="1st Owner">1st Owner</option>
                                        <option value="2nd Owner">2nd Owner</option>
                                        <option value="3rd or More Owners">3rd or More Owners</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>City *</label>
                                    <Input name="city" placeholder="e.g. Pune" value={formData.city} onChange={handleChange} fullWidth />
                                </div>
                                <div className="form-group">
                                    <label>State *</label>
                                    <Input name="state" placeholder="e.g. Maharashtra" value={formData.state} onChange={handleChange} fullWidth />
                                </div>
                                <div className="form-group">
                                    <label>Pincode *</label>
                                    <Input name="pincode" type="number" placeholder="e.g. 411001" value={formData.pincode} onChange={handleChange} fullWidth />
                                </div>
                                <div className="form-group">
                                    <label>Mileage (kmpl)</label>
                                    <Input name="mileage" type="number" placeholder="e.g. 18" value={formData.mileage} onChange={handleChange} fullWidth />
                                </div>
                                <div className="form-group">
                                    <label>Engine (cc)</label>
                                    <Input name="engine" type="number" placeholder="e.g. 1197" value={formData.engine} onChange={handleChange} fullWidth />
                                </div>

                                <div className="form-group">
                                    <label>Vehicle Type</label>
                                    <select name="vehicleType" className="form-select" value={formData.vehicleType} onChange={handleChange}>
                                        {VEHICLE_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Color</label>
                                    <select name="color" className="form-select" value={formData.color} onChange={handleChange}>
                                        <option value="">Select Color</option>
                                        {COLORS.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Fuel Type</label>
                                    <select name="fuelType" className="form-select" value={formData.fuelType} onChange={handleChange}>
                                        {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
                                    </select>
                                </div>

                                {/* Image Upload Component */}
                                <div className="form-group form-group-full">
                                    <label>Upload Images *</label>
                                    <p className="text-xs text-muted mb-2">Select images. You can click 'Add More Images' to accrue multiple.</p>
                                    <div className="upload-container" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <Button type="button" variant="outline" onClick={() => document.getElementById('imageFile').click()}>
                                                <Upload size={16} style={{marginRight: '8px'}} /> {selectedImages.length === 0 ? 'Upload Images' : 'Add More Images'}
                                            </Button>
                                            <input 
                                                id="imageFile"
                                                type="file" 
                                                accept="image/*" 
                                                multiple 
                                                onChange={handleImageSelect} 
                                                disabled={uploadingImages || submitting}
                                                style={{ display: 'none' }}
                                            />
                                        </div>
                                        
                                        {selectedImages.length > 0 && (
                                            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '8px' }}>
                                                {selectedImages.map((file, idx) => (
                                                    <div key={idx} style={{ position: 'relative', width: '100px', height: '100px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                                                        <img src={URL.createObjectURL(file)} alt={`Preview ${idx+1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                        <button 
                                                            type="button"
                                                            onClick={() => removeImage(idx)}
                                                            style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(0,0,0,0.6)', color: 'white', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', border: 'none', cursor: 'pointer' }}
                                                        >
                                                            ✕
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="form-group form-group-full">
                                    <label>Description</label>
                                    <textarea
                                        name="description"
                                        className="form-textarea"
                                        rows="3"
                                        placeholder="Describe your vehicle..."
                                        value={formData.description}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <Button type="submit" variant="gradient" size="lg" disabled={submitting} style={{ marginTop: '16px' }}>
                                {submitting ? 'Posting...' : '🚗 Post Car'}
                            </Button>
                        </form>
                    </Card>
                )}

                {/* Account Tab */}
                {activeTab === 'account' && (
                    <Card className="dashboard-section">
                        <h2>Account Details</h2>
                        <div className="account-info">
                            <div className="account-avatar">{(user?.name || user?.email || '?').charAt(0).toUpperCase()}</div>
                            <div>
                                <p><strong>Name:</strong> {user?.name || '—'}</p>
                                <p><strong>Email:</strong> {user?.email}</p>
                                <p><strong>Phone:</strong> {user?.phone || 'Not set'}</p>
                                <p><strong>Role:</strong> {user?.role || 'user'}</p>
                            </div>
                        </div>
                        <Button variant="outline" onClick={handleLogout} style={{ marginTop: '24px' }}>
                            <LogOut size={16} /> Sign Out
                        </Button>
                    </Card>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
