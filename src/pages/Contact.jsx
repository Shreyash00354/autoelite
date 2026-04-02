import React from 'react';
import { MapPin, Phone, Mail, Send } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import './Listings.css';

const Contact = () => {
    return (
        <div className="contact-page" style={{ padding: '80px 0' }}>
            <div className="container">
                <div className="text-center mb-16 animate-slide-up">
                    <h1 className="page-title mb-4">Contact <span className="text-gradient">Us</span></h1>
                    <p className="text-muted">Have questions? We're here to help you find your dream ride.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-12 animate-slide-up stagger-1">
                    {/* Contact Info */}
                    <div className="space-y-8">
                        <div className="glass p-8 rounded-2xl flex items-start gap-6">
                            <div className="bg-brand-primary/10 p-4 rounded-xl text-brand-primary">
                                <MapPin size={24} />
                            </div>
                            <div>
                                <h4 className="mb-1">Our Office</h4>
                                <p className="text-secondary">Dy patil technical campus Talsande, kolhapur 416207</p>
                            </div>
                        </div>

                        <div className="glass p-8 rounded-2xl flex items-start gap-6">
                            <div className="bg-brand-primary/10 p-4 rounded-xl text-brand-primary">
                                <Phone size={24} />
                            </div>
                            <div>
                                <h4 className="mb-1">Phone Number</h4>
                                <p className="text-secondary">91+9992999269</p>
                            </div>
                        </div>

                        <div className="glass p-8 rounded-2xl flex items-start gap-6">
                            <div className="bg-brand-primary/10 p-4 rounded-xl text-brand-primary">
                                <Mail size={24} />
                            </div>
                            <div>
                                <h4 className="mb-1">Email Address</h4>
                                <p className="text-secondary">carforsale09@gmail.com</p>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="glass p-8 rounded-2xl border border-brand-primary/20">
                        <h3 className="mb-6">Send us a message</h3>
                        <form className="space-y-4" onSubmit={e => e.preventDefault()}>
                            <div className="grid grid-cols-2 gap-4">
                                <Input label="First Name" placeholder="John" fullWidth />
                                <Input label="Last Name" placeholder="Doe" fullWidth />
                            </div>
                            <Input label="Email Address" type="email" placeholder="john@example.com" fullWidth />
                            <div className="form-group">
                                <label className="block text-sm font-semibold mb-2">Message</label>
                                <textarea 
                                    className="w-full bg-bg-primary border border-border-color rounded-lg p-3 min-h-[150px] outline-none focus:border-brand-primary transition"
                                    placeholder="Tell us what you're looking for..."
                                ></textarea>
                            </div>
                            <Button variant="gradient" fullWidth>
                                <Send size={18} /> Send Message
                            </Button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Contact;
