import { ReactNode } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: ReactNode;
}

export default function Input({ icon, ...props }: InputProps) {
  return (
    <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-blue-500">
      {icon && <span className="text-gray-400 mr-2">{icon}</span>}
      <input
        {...props}
        className="w-full outline-none text-gray-700"
      />
    </div>
  );
}
