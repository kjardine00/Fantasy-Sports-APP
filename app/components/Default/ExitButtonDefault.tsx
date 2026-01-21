import ButtonDefault, { ButtonDefaultProps } from './ButtonDefault';
import { X } from 'lucide-react';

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
      <X className="w-4 h-4" />
    </ButtonDefault>
  );
};

export default ExitButtonDefault;

