import React from 'react';
import { Loader2 } from 'lucide-react'; // লোডিং আইকন

const Button = ({ text, onClick, type = "button", loading = false, fullWidth = false, variant = "primary" }) => {
  
  const baseClass = "px-6 py-2 rounded-lg font-semibold transition duration-200 flex items-center justify-center";
  
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    danger: "bg-red-500 text-white hover:bg-red-600",
    outline: "border border-gray-300 text-gray-700 hover:bg-gray-50"
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={loading}
      className={`${baseClass} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
    >
      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {text}
    </button>
  );
};

export default Button;