import React from 'react';
import './Input.css';

const Input = React.forwardRef(({
    label,
    error,
    icon,
    className = '',
    fullWidth = true,
    ...props
}, ref) => {
    const wrapperClasses = `input-wrapper ${fullWidth ? 'w-full' : ''} ${className}`;
    const inputClasses = `input-field ${error ? 'input-error' : ''} ${icon ? 'has-icon' : ''}`;

    return (
        <div className={wrapperClasses}>
            {label && <label className="input-label">{label}</label>}
            <div className="input-container">
                {icon && <span className="input-icon">{icon}</span>}
                <input
                    ref={ref}
                    className={inputClasses}
                    {...props}
                />
            </div>
            {error && <span className="input-error-msg">{error}</span>}
        </div>
    );
});

Input.displayName = 'Input';

export default Input;
