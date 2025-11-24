import React from 'react';
import ButtonDefault, { ButtonDefaultProps } from './ButtonDefault';

export interface ExitButtonDefaultProps extends Omit<ButtonDefaultProps, 'variant' | 'children' | 'shape'> {
  /**
   * Optional aria-label for accessibility
   * @default "Close"
   */
  'aria-label'?: string;
}

const ExitButtonDefault = ({
  size = 'sm',
  className = '',
  'aria-label': ariaLabel = 'Close',
  ...props
}: ExitButtonDefaultProps) => {
  return (
    <ButtonDefault
      variant="ghost"
      size={size}
      shape="rounded-full"
      className={`absolute top-4 right-4 z-10 w-8 h-8 min-h-8 p-0 flex items-center justify-center hover:bg-base-200 transition-all duration-200 ${className}`}
      aria-label={ariaLabel}
      {...props}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2.5}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6 18L18 6M6 6l12 12"
        />
      </svg>
    </ButtonDefault>
  );
};

export default ExitButtonDefault;

