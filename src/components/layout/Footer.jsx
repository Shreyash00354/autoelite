import React from 'react';
import { Link } from 'react-router-dom';
import { Car, Bike, Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from 'lucide-react';
import './Footer.css';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container footer-container">
                <div className="footer-grid">
                    {/* Brand Info */}
                    <div className="footer-brand">
                        <Link to="/" className="footer-logo">
                            <span className="logo-icon-wrap-sm">
                                <Car size={16} className="logo-car-sm" />
                                <Bike size={14} className="logo-bike-sm" />
                            </span>
                            <span className="logo-text">Auto<span className="text-gradient">Elite</span></span>
                        </Link>
                        <p className="footer-desc">
                            Your premium destination for buying and selling top-quality cars and bikes. Experience excellence in every ride.
                        </p>
                        <div className="social-links">
                            <a href="#" className="social-link"><Facebook size={20} /></a>
                            <a href="#" className="social-link"><Twitter size={20} /></a>
                            <a href="#" className="social-link"><Instagram size={20} /></a>
                            <a href="#" className="social-link"><Linkedin size={20} /></a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="footer-links-col">
                        <h4 className="footer-heading">Quick Links</h4>
                        <ul className="footer-links">
                            <li><Link to="/">Home</Link></li>
                            <li><Link to="/cars">Browse Cars</Link></li>
                            <li><Link to="/bikes">Browse Bikes</Link></li>
                            <li><Link to="/sell">Sell Vehicle</Link></li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div className="footer-links-col">
                        <h4 className="footer-heading">Support</h4>
                        <ul className="footer-links">
                            <li><Link to="/contact">Contact Us</Link></li>
                            <li><Link to="/faq">FAQ</Link></li>
                            <li><Link to="/terms">Terms of Service</Link></li>
                            <li><Link to="/privacy">Privacy Policy</Link></li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div className="footer-contact">
                        <h4 className="footer-heading">Contact Info</h4>
                        <ul className="contact-list">
                            <li>
                                <MapPin size={18} className="contact-icon" />
                                <span>Dy patil technical campus Talsande, kolhapur 416207</span>
                            </li>
                            <li>
                                <Phone size={18} className="contact-icon" />
                                <span>91+9992999269</span>
                            </li>
                            <li>
                                <Mail size={18} className="contact-icon" />
                                <span>carforsale09@gmail.com</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>&copy; {new Date().getFullYear()} AutoElite. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
