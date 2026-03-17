import React from 'react';

export const Textarea = React.forwardRef(({ className, ...props }, ref) => (
  <textarea
    className={`flex w-full px-3 py-2 text-sm focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    ref={ref}
    {...props}
  />
));
Textarea.displayName = "Textarea";
