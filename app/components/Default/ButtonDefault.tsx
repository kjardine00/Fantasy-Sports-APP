import React from 'react';
import Link from 'next/link';

export type ButtonVariant = 
  | 'primary' 
  | 'secondary' 
  | 'accent' 
  | 'info'
  | 'success'
  | 'warning' 
  | 'error' 
  | 'outline' 
  | 'outline-primary'
  | 'outline-secondary'
  | 'ghost';

export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonShape = 'square' | 'rounded' | 'rounded-full';

export interface ButtonDefaultProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  isLoading?: boolean;
  loadingText?: string;
  href?: string;
  children: React.ReactNode;
  className?: string;
}

const ButtonDefault = ({
  variant = 'primary',
  size = 'md',
  shape = 'rounded-full',
  isLoading = false,
  loadingText,
  href,
  children,
  className = '',
  disabled,
  ...props
}: ButtonDefaultProps) => {
  // Build base classes
  const baseClasses = 'btn';
  
  // Variant classes
  const variantClasses = variant === 'outline' 
    ? 'btn-outline btn-secondary'
    : variant === 'outline-primary'
    ? 'btn-outline btn-primary'
    : variant === 'outline-secondary'
    ? 'btn-outline btn-secondary'
    : variant === 'accent'
    ? 'btn-accent'
    : variant === 'info'
    ? 'btn-info'
    : `btn-${variant}`;
  
  // Size classes
  const sizeClasses = size !== 'md' ? `btn-${size}` : '';
  
  // Shape classes
  const shapeClasses = shape === 'square' ? '' : shape;
  
  // Combine all classes
  const buttonClasses = [
    baseClasses,
    variantClasses,
    sizeClasses,
    shapeClasses,
    className
  ].filter(Boolean).join(' ');

  // Loading state
  const isDisabled = disabled || isLoading;
  const displayText = isLoading ? (loadingText || 'Loading...') : children;
  const showSpinner = isLoading;

  // If href is provided, render as Link
  if (href) {
    return (
      <Link 
        href={href} 
        className={buttonClasses}
        aria-disabled={isDisabled}
        {...(isDisabled && { onClick: (e) => e.preventDefault() })}
      >
        {showSpinner && (
          <span className="loading loading-spinner loading-sm"></span>
        )}
        {displayText}
      </Link>
    );
  }

  // Render as button
  return (
    <button
      className={buttonClasses}
      disabled={isDisabled}
      {...props}
    >
      {showSpinner && (
        <span className="loading loading-spinner loading-sm"></span>
      )}
      {displayText}
    </button>
  );
};

export default ButtonDefault;
