import React from 'react';
import { 
  SquarePen, 
  Check, 
  X, 
  Save, 
  Trash, 
  Settings, 
  ArrowUp, 
  ArrowDown, 
  Plus, 
  Minus 
} from 'lucide-react';

export type IconName = 
  | 'edit'
  | 'check'
  | 'cancel'
  | 'save'
  | 'delete'
  | 'settings'
  | 'close'
  | 'arrow-up'
  | 'arrow-down'
  | 'plus'
  | 'minus';

export interface IconDefaultProps {
  name: IconName;
  className?: string;
  size?: number | string;
  strokeWidth?: number;
  fill?: string;
  stroke?: string;
}

// Map IconDefault names to Lucide React components
const iconMap: Record<IconName, React.ComponentType<any>> = {
  edit: SquarePen,
  check: Check,
  cancel: X,
  save: Save,
  delete: Trash,
  settings: Settings,
  close: X,
  'arrow-up': ArrowUp,
  'arrow-down': ArrowDown,
  plus: Plus,
  minus: Minus,
};

const IconDefault = ({
  name,
  className = 'h-5 w-5',
  size,
  strokeWidth = 2,
  fill,
  stroke = 'currentColor',
}: IconDefaultProps) => {
  const IconComponent = iconMap[name];
  
  if (!IconComponent) {
    console.warn(`Icon "${name}" not found`);
    return null;
  }

  // Build style object for size if provided
  const sizeStyle = size 
    ? typeof size === 'number' 
      ? { width: `${size}px`, height: `${size}px` }
      : { width: size, height: size }
    : {};

  // Build props for Lucide icon
  const iconProps: any = {
    className,
    style: sizeStyle,
    strokeWidth,
  };

  // Only add fill and stroke if they differ from defaults
  // Lucide icons use currentColor by default for stroke
  if (fill && fill !== 'none') {
    iconProps.fill = fill;
  }
  if (stroke && stroke !== 'currentColor') {
    iconProps.stroke = stroke;
  }

  return <IconComponent {...iconProps} />;
};

export default IconDefault;