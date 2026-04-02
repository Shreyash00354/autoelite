import React from 'react';
import { MapPin, Phone, Mail, Clock, ShieldCheck, Award } from 'lucide-react';
import './Listings.css'; // Reuse some basic styles

const About = () => {
    return (
        <div className="about-page" style={{ padding: '80px 0' }}>
            <div className="container">
                <div className="text-center mb-16 animate-slide-up">
                    <h1 className="page-title mb-4">About <span className="text-gradient">AutoElite</span></h1>
                    <p className="text-muted" style={{ maxWidth: '800px', margin: '0 auto', fontSize: '1.2rem' }}>
                        Welcome to AutoElite, your number one source for all things vehicles. We're dedicated to giving you the very best of cars and bikes, with a focus on dependability, customer service, and uniqueness.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-12 items-center mb-20 animate-slide-up stagger-1">
                    <div>
                        <h2 className="mb-6">Our Journey</h2>
                        <p className="text-secondary mb-4">
                            Founded in 2024, AutoElite has come a long way from its beginnings. When we first started out, our passion for high-quality vehicles drove us to do intense research so that AutoElite can offer you the world's most premium automotive marketplace.
                        </p>
                        <p className="text-secondary">
                            We now serve customers all over the region and are thrilled that we're able to turn our passion into our own website. We hope you enjoy our products as much as we enjoy offering them to you.
                        </p>
                    </div>
                    <div className="glass p-8 rounded-2xl">
                        <h3 className="mb-4">Our Values</h3>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <ShieldCheck className="text-brand-primary" size={24} />
                                <div><strong>Integrity</strong>: We believe in honest and transparent dealings.</div>
                            </li>
                            <li className="flex items-start gap-3">
                                <Award className="text-brand-primary" size={24} />
                                <div><strong>Quality</strong>: Only the best vehicles make it to our listings.</div>
                            </li>
                            <li className="flex items-start gap-3">
                                <Clock className="text-brand-primary" size={24} />
                                <div><strong>Efficiency</strong>: Saving your time with a streamlined process.</div>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="glass p-10 rounded-3xl animate-slide-up stagger-2">
                    <h2 className="text-center mb-10">Our Location</h2>
                    <div className="grid md:grid-cols-3 gap-8 text-center">
                        <div>
                            <MapPin className="mx-auto mb-4 text-brand-primary" size={32} />
                            <h4>Visit Us</h4>
                            <p className="text-muted">Dy patil technical campus Talsande,<br/> kolhapur 416207</p>
                        </div>
                        <div>
                            <Phone className="mx-auto mb-4 text-brand-primary" size={32} />
                            <h4>Call Us</h4>
                            <p className="text-muted">91+9992999269</p>
                        </div>
                        <div>
                            <Mail className="mx-auto mb-4 text-brand-primary" size={32} />
                            <h4>Email Us</h4>
                            <p className="text-muted">carforsale09@gmail.com</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default About;
