import React from 'react';

// Common className constants
export const SELECT_CLASSES = "select select-bordered w-full max-w-xs focus:select-primary transition-all";
export const INPUT_CLASSES = "input input-bordered input-md w-full max-w-xs focus:input-primary transition-all";
export const DISPLAY_TEXT_CLASSES = "text-base-content font-medium";

interface SelectInputProps {
  value: string | number;
  onChange: (value: number) => void;
  options: Array<{ value: number | string; label: string; disabled?: boolean }>;
  className?: string;
  error?: boolean;
  placeholder?: string;
}

export const SelectInput: React.FC<SelectInputProps> = ({
  value,
  onChange,
  options,
  className = SELECT_CLASSES,
  error = false,
  placeholder,
}) => {
  return (
    <div className="form-control">
      <select
        value={value.toString()}
        onChange={(e) => {
          const newValue = e.target.value;
          if (newValue !== "" && !isNaN(Number(newValue))) {
            onChange(Number(newValue));
          }
        }}
        className={`${className} ${error ? "select-error" : ""}`}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export const TextInput: React.FC<TextInputProps> = ({
  value,
  onChange,
  className = INPUT_CLASSES,
}) => {
  return (
    <label className="floating-label">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={className}
      />
    </label>
  );
};

interface DisplayTextProps {
  value: string | number;
  className?: string;
}

export const DisplayText: React.FC<DisplayTextProps> = ({
  value,
  className = DISPLAY_TEXT_CLASSES,
}) => {
  return <span className={className}>{value}</span>;
};
