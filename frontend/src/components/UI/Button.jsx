import React from 'react';
const Button = ({
  title = '',
  className = '',
  onClick,
  disabled = false,
  loading = false,
  icon,
  iconSize = 16,
  variant = 'primary',
  size = 'md',
}) => {
  const baseClasses = `
    relative overflow-hidden
    inline-flex items-center justify-center gap-2
    font-semibold text-sm
    rounded-xl
    transition-all duration-300 ease-out
    transform-gpu
    focus:outline-none focus:ring-4 focus:ring-opacity-50
    active:scale-[0.98]
    disabled:cursor-not-allowed
    group
  `;

  const variants = {
    default: `
      bg-gradient-to-br from-violet-500 via-purple-600 to-purple-700
      text-gray-800
      shadow-md shadow-gray-500/25
      hover:shadow-lg hover:shadow-gray-500/40
      focus:ring-gray-500
      before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/20 before:to-transparent before:opacity-0 before:transition-opacity before:duration-300
      hover:before:opacity-100
      disabled:from-gray-400 disabled:to-gray-500 disabled:shadow-none disabled:text-gray-200
    `,
    primary: `
      bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700
      text-white
      shadow-lg shadow-blue-500/25
      hover:shadow-xl hover:shadow-blue-500/40      
      focus:ring-blue-500
      before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/20 before:to-transparent before:opacity-0 before:transition-opacity before:duration-300
      hover:before:opacity-100
      disabled:from-gray-400 disabled:to-gray-500 disabled:shadow-none disabled:text-gray-200
    `,
    secondary: `
      bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500
      text-white
      shadow-lg shadow-purple-500/25
      hover:shadow-xl hover:shadow-purple-500/40      
      focus:ring-purple-500
      before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/20 before:to-transparent before:opacity-0 before:transition-opacity before:duration-300
      hover:before:opacity-100
      disabled:from-gray-400 disabled:to-gray-500 disabled:shadow-none disabled:text-gray-200
    `,
    ternary: `
      bg-gradient-to-br from-yellow-500 via-yellow-600 to-orange-500
      text-white
      shadow-lg shadow-yellow-500/25
      hover:shadow-xl hover:shadow-yellow-500/40      
      focus:ring-yellow-500
      before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/20 before:to-transparent before:opacity-0 before:transition-opacity before:duration-300
      hover:before:opacity-100
      disabled:from-gray-400 disabled:to-gray-500 disabled:shadow-none disabled:text-gray-200
    `,
    success: `
      bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600
      text-white
      shadow-lg shadow-emerald-500/25
      hover:shadow-xl hover:shadow-emerald-500/40      
      focus:ring-emerald-500
      before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/20 before:to-transparent before:opacity-0 before:transition-opacity before:duration-300
      hover:before:opacity-100
      disabled:from-gray-400 disabled:to-gray-500 disabled:shadow-none disabled:text-gray-200
    `,
    danger: `
      bg-gradient-to-br from-red-500 via-rose-500 to-pink-600
      text-white
      shadow-lg shadow-red-500/25
      hover:shadow-xl hover:shadow-red-500/40      
      focus:ring-red-500
      before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/20 before:to-transparent before:opacity-0 before:transition-opacity before:duration-300
      hover:before:opacity-100
      disabled:from-gray-400 disabled:to-gray-500 disabled:shadow-none disabled:text-gray-200
    `,
    outline: `
      bg-transparent
      border-2 border-blue-500
      text-blue-600
      hover:bg-gray-100 hover:text-black
      hover:shadow-lg hover:shadow-blue-500/25      
      focus:ring-blue-500
      disabled:border-gray-300 disabled:text-gray-400 disabled:shadow-none
    `,
    ghost: `
      bg-transparent
      text-gray-700
      hover:bg-gray-100      
      focus:ring-gray-500
      disabled:text-gray-400 disabled:shadow-none
    `,
  };

  const sizes = {
    xs: 'px-2 py-1 text-xs',
    sm: 'px-3 py-1.5 text-xs',
    base: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-sm',
    lg: 'px-8 py-4 text-base',
    xl: 'px-10 py-5 text-lg',
  };

  const isDisabled = disabled || loading;

  return (
    <button
      className={`
        ${baseClasses}
        ${variants[variant]}
        ${sizes[size]}
        ${isDisabled ? 'opacity-60' : ''}
        ${className}
      `}
      onClick={onClick}
      disabled={isDisabled}
      title={title}
    >
      {/* Ripple effect overlay */}
      <div className="absolute inset-0 overflow-hidden rounded-xl">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex items-center justify-center gap-2">
        {loading ? (
          <span
            className={`animate-pulse ${variant === 'outline' || variant === 'ghost' ? 'text-blue-600' : 'text-white'}`}
          >
            Loading...
          </span>
        ) : (
          <>
            {icon && (
              <span>
                {React.cloneElement(icon, { className: `w-${iconSize / 4} h-${iconSize / 4}` })}
              </span>
            )}
            <span className="relative">{title}</span>
          </>
        )}
      </div>
    </button>
  );
};

export { Button };
