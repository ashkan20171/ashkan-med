import React from 'react';

/** Shared button primitive. Keep visual variants consistent across the app. */
export default function Button({ variant = 'primary', size = 'md', className = '', children, ...props }) {
  return <button className={`btn btn-${variant} ${size === 'sm' ? 'small' : ''} ${className}`.trim()} {...props}>{children}</button>;
}
