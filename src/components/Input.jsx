export default function Input({ type = "text", className = '', placeholder, value, onChange, icon, ...props }) {
  return (
    <div className="relative">
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full px-4 py-2 border rounded-md text-sm focus:outline-none"
        {...props}
      />
      {icon && <span className="absolute right-3 top-2.5">{icon}</span>}
    </div>
  );
}
