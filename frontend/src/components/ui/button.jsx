import React from 'react';

export const Button = React.forwardRef(({ className, type = "button", ...props }, ref) => (
  <button
    ref={ref}
    type={type}
    className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 disabled:pointer-events-none ${className}`}
    {...props}
  />
));
Button.displayName = "Button";
