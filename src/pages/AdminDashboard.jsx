import React, { useState, useEffect } from 'react';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { Users, Car, Trash2 } from 'lucide-react';
import Card from '../components/ui/Card';
import './Dashboard.css';

const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const [allListings, setAllListings] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [carsSnap, usersSnap] = await Promise.all([
                    getDocs(collection(db, 'cars')),
                    getDocs(collection(db, 'users')),
                ]);
                setAllListings(carsSnap.docs.map(d => ({ _id: d.id, ...d.data() })));
                setAllUsers(usersSnap.docs.map(d => ({ _id: d.id, ...d.data() })));
            } catch (err) {
                console.error('Admin data fetch error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleDeleteListing = async (id) => {
        if (!window.confirm('Delete this listing?')) return;
        await deleteDoc(doc(db, 'cars', id));
        setAllListings(allListings.filter(l => l._id !== id));
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm('Remove this user from Firestore? (Does NOT delete Firebase Auth account)')) return;
        await deleteDoc(doc(db, 'users', id));
        setAllUsers(allUsers.filter(u => u._id !== id));
    };

    if (loading) return <div className="container" style={{ padding: '40px 0' }}>Loading admin dashboard...</div>;

    return (
        <div className="dashboard-page">
            <div className="container">
                <div className="dashboard-header animate-slide-up">
                    <div className="profile-info">
                        <div className="profile-avatar">{user?.name?.charAt(0)}</div>
                        <div>
                            <h1>Admin Console</h1>
                            <span className="user-role role-admin">Admin</span>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="stats-grid mb-10">
                    <Card className="stat-card">
                        <div className="stat-icon"><Users size={24} /></div>
                        <div className="stat-info">
                            <h3>Total Users</h3>
                            <p>{allUsers.length}</p>
                        </div>
                    </Card>
                    <Card className="stat-card">
                        <div className="stat-icon"><Car size={24} /></div>
                        <div className="stat-info">
                            <h3>Total Listings</h3>
                            <p>{allListings.length}</p>
                        </div>
                    </Card>
                </div>

                {/* Users Table */}
                <Card className="mb-10">
                    <h3 className="mb-4">All Users</h3>
                    <div className="table-wrapper">
                        <table className="dashboard-table">
                            <thead>
                                <tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr>
                            </thead>
                            <tbody>
                                {allUsers.map(u => (
                                    <tr key={u._id}>
                                        <td>{u.name}</td>
                                        <td>{u.email}</td>
                                        <td><span className={`status-badge ${u.role === 'admin' ? 'active' : ''}`}>{u.role}</span></td>
                                        <td>
                                            <button className="action-btn text-danger" onClick={() => handleDeleteUser(u._id)}>
                                                <Trash2 size={14} /> Remove
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Listings Table */}
                <Card>
                    <h3 className="mb-4">All Listings</h3>
                    <div className="table-wrapper">
                        <table className="dashboard-table">
                            <thead>
                                <tr><th>Name</th><th>Type</th><th>Price</th><th>Seller</th><th>Actions</th></tr>
                            </thead>
                            <tbody>
                                {allListings.map(v => (
                                    <tr key={v._id}>
                                        <td>{v.name || v.title}</td>
                                        <td>{v.vehicleType}</td>
                                        <td>₹{Number(v.price).toLocaleString('en-IN')}</td>
                                        <td>{v.sellerName || v.sellerEmail || '—'}</td>
                                        <td>
                                            <button className="action-btn text-danger" onClick={() => handleDeleteListing(v._id)}>
                                                <Trash2 size={14} /> Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default AdminDashboard;
