import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import './Login.css';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { login, signup } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const from = location.state?.from?.pathname || '/dashboard';

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            let result;
            if (isLogin) {
                if (!formData.email || !formData.password) {
                    throw new Error('Please fill in all fields');
                }
                result = await login(formData.email, formData.password);
            } else {
                if (!formData.name || !formData.email || !formData.password) {
                    throw new Error('Please fill in all fields');
                }
                result = await signup(formData.name, formData.email, formData.password, formData.phone);
            }

            if (result.success) {
                navigate('/dashboard', { replace: true });
            } else {
                setError(result.error);
            }
        } catch (err) {
            setError(err.message || 'Authentication failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-card glass animate-slide-up">
                    <div className="auth-header">
                        <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                        <p>{isLogin ? 'Sign in to manage your vehicles and listings' : 'Join AutoElite to start buying and selling'}</p>
                    </div>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        {!isLogin && (
                            <Input
                                label="Full Name"
                                name="name"
                                type="text"
                                placeholder="John Doe"
                                icon={<UserIcon size={18} />}
                                value={formData.name}
                                onChange={handleChange}
                            />
                        )}

                        <Input
                            label="Email Address"
                            name="email"
                            type="email"
                            placeholder="you@example.com"
                            icon={<Mail size={18} />}
                            value={formData.email}
                            onChange={handleChange}
                        />

                        <Input
                            label="Password"
                            name="password"
                            type="password"
                            placeholder="••••••••"
                            icon={<Lock size={18} />}
                            value={formData.password}
                            onChange={handleChange}
                        />

                        {error && <div className="auth-error">{error}</div>}

                        {isLogin && (
                            <div className="auth-forgot">
                                <a href="#forgot" onClick={(e) => e.preventDefault()}>Forgot Password?</a>
                            </div>
                        )}

                        <Button
                            type="submit"
                            variant="gradient"
                            fullWidth
                            size="lg"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
                        </Button>
                    </form>

                    <div className="auth-switch">
                        <p>
                            {isLogin ? "Don't have an account? " : "Already have an account? "}
                            <button
                                className="switch-btn"
                                onClick={() => {
                                    setIsLogin(!isLogin);
                                    setError('');
                                }}
                            >
                                {isLogin ? 'Sign Up' : 'Sign In'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
