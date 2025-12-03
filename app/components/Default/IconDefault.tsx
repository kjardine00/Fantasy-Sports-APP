import React from 'react';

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

const iconPaths: Record<IconName, string> = {
  edit: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
  check: 'M5 13l4 4L19 7',
  cancel: 'M6 18L18 6M6 6l12 12',
  save: 'M5 13l4 4L19 7',
  delete: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16',
  settings: 'M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5a3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97c0-.33-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.4-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17.59-1.69.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1c0 .33.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.66Z',
  close: 'M6 18L18 6M6 6l12 12',
  'arrow-up': 'M5 15l7-7 7 7',
  'arrow-down': 'M19 9l-7 7-7-7',
  plus: 'M12 4v16m8-8H4',
  minus: 'M20 12H4',
};

const IconDefault = ({
  name,
  className = 'h-5 w-5',
  size,
  strokeWidth = 2,
  fill = 'none',
  stroke = 'currentColor',
}: IconDefaultProps) => {
  const path = iconPaths[name];
  
  if (!path) {
    console.warn(`Icon "${name}" not found`);
    return null;
  }

  const sizeStyle = size 
    ? typeof size === 'number' 
      ? { width: `${size}px`, height: `${size}px` }
      : { width: size, height: size }
    : {};

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={sizeStyle}
      fill={fill}
      viewBox="0 0 24 24"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
};

export default IconDefault;