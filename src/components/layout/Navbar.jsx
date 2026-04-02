import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Sun, Moon, Menu, X, Car, Bike, User, LogOut, LayoutDashboard } from 'lucide-react';
import Button from '../ui/Button';
import './Navbar.css';

const Navbar = () => {
    const { isDark, toggleTheme } = useTheme();
    const { user, logout } = useAuth();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close mobile menu on route change
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [location.pathname]);

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Cars', path: '/cars' },
        { name: 'Bikes', path: '/bikes' },
        { name: 'About', path: '/about' },
        { name: 'Contact', path: '/contact' },
    ];

    return (
        <header className={`navbar ${isScrolled ? 'navbar-scrolled glass' : ''}`}>
            <div className="container navbar-container">
                {/* Logo */}
                <Link to="/" className="navbar-logo">
                    <span className="logo-icon-wrap">
                        <Car size={24} className="logo-car" />
                        <Bike size={20} className="logo-bike" />
                    </span>
                    <span className="logo-text">Auto<span className="text-gradient">Elite</span></span>
                </Link>

                {/* Desktop Navigation */}
                <nav className="navbar-links hidden-mobile">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
                        >
                            {link.name}
                        </Link>
                    ))}
                </nav>

                {/* Actions */}
                <div className="navbar-actions">
                    <button
                        onClick={toggleTheme}
                        className="theme-toggle hover-scale"
                        aria-label="Toggle Theme"
                    >
                        {isDark ? <Sun size={20} /> : <Moon size={20} />}
                    </button>

                    <div className="hidden-mobile flex-center gap-3">
                        {user ? (
                            <>
                                {user.role === 'admin' && (
                                    <Button variant="ghost" size="sm" icon={<LayoutDashboard size={18} />} onClick={() => navigate('/admin/dashboard')}>
                                        Admin Dashboard
                                    </Button>
                                )}
                                <Button variant="ghost" size="sm" icon={<LayoutDashboard size={18} />} onClick={() => navigate('/dashboard')}>
                                    My Dashboard
                                </Button>
                                <button title="Logout" onClick={() => { logout(); navigate('/'); }} className="theme-toggle hover-scale" style={{ width: '36px', height: '36px' }}>
                                    <LogOut size={16} />
                                </button>
                            </>
                        ) : (
                            <Button variant="ghost" size="sm" icon={<User size={18} />} onClick={() => navigate('/login')}>
                                Login
                            </Button>
                        )}
                        <Button variant="gradient" size="sm" onClick={() => navigate(user ? '/dashboard' : '/login')}>
                            Sell Car
                        </Button>
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button
                        className="mobile-menu-toggle hidden-desktop"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            <div className={`mobile-menu ${isMobileMenuOpen ? 'open' : ''}`}>
                <div className="mobile-menu-inner">
                    <nav className="mobile-nav-links">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                to={link.path}
                                className={`mobile-nav-link ${location.pathname === link.path ? 'active' : ''}`}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </nav>
                    <div className="mobile-menu-footer">
                        {user ? (
                            <>
                                {user.role === 'admin' && (
                                    <Button variant="outline" fullWidth className="mb-3" icon={<LayoutDashboard size={18} />} onClick={() => navigate('/admin/dashboard')}>
                                        Admin Dashboard
                                    </Button>
                                )}
                                <Button variant="outline" fullWidth className="mb-3" icon={<LayoutDashboard size={18} />} onClick={() => navigate('/dashboard')}>
                                    My Dashboard
                                </Button>
                                <Button variant="ghost" fullWidth className="mb-3" icon={<LogOut size={18} />} onClick={() => { logout(); navigate('/'); }}>
                                    Logout
                                </Button>
                            </>
                        ) : (
                            <Button variant="outline" fullWidth className="mb-3" icon={<User size={18} />} onClick={() => navigate('/login')}>
                                Login
                            </Button>
                        )}
                        <Button variant="gradient" fullWidth onClick={() => navigate(user ? '/dashboard' : '/login')}>
                            Sell Car
                        </Button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
