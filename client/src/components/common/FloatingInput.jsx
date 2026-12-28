import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const FloatingInput = ({
  label,
  id,
  type = 'text',
  error,
  icon: Icon,
  className = '',
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="relative w-full">
      <div className="relative flex items-center group">
        {Icon && (
          <div className="absolute left-4 text-text-muted group-focus-within:text-accent-main transition-colors z-10 pointer-events-none">
            <Icon className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
          </div>
        )}

        <input
          id={id}
          type={inputType}
          placeholder=" "
          className={`peer w-full min-h-[48px] bg-white/65 border border-white/85 rounded-[18px] px-4 py-3 ${
            Icon ? 'pl-11 sm:pl-12' : ''
          } ${
            isPassword ? 'pr-12' : ''
          } text-text-primary placeholder-transparent focus:outline-none focus:bg-white/90 focus:border-accent-main transition-all text-sm shadow-xs ${
            error ? 'border-red-600 focus:border-red-600' : ''
          } ${className}`}
          {...props}
        />

        <label
          htmlFor={id}
          className={`absolute pointer-events-none transition-all duration-200 ${
            Icon ? 'left-11 sm:left-12' : 'left-4'
          } top-3.5 text-text-muted text-xs font-medium peer-focus:-top-2.5 peer-focus:left-3 peer-focus:text-[11px] peer-focus:font-semibold peer-focus:text-accent-main peer-focus:bg-[#FDF1EB] peer-focus:px-2 peer-focus:py-0.5 peer-focus:rounded-full peer-[:not(:placeholder-shown)]:-top-2.5 peer-[:not(:placeholder-shown)]:left-3 peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:font-semibold peer-[:not(:placeholder-shown)]:text-accent-main peer-[:not(:placeholder-shown)]:bg-[#FDF1EB] peer-[:not(:placeholder-shown)]:px-2 peer-[:not(:placeholder-shown)]:py-0.5 peer-[:not(:placeholder-shown)]:rounded-full truncate max-w-[82%]`}
        >
          {label}
        </label>

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-1.5 z-10 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-text-secondary hover:text-accent-main hover:bg-white/60 transition-colors cursor-pointer"
            title={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </button>
        )}
      </div>

      {error && (
        <p className="text-xs text-[#B42318] mt-1.5 ml-2 font-semibold">{error}</p>
      )}
    </div>
  );
};

export default FloatingInput;
