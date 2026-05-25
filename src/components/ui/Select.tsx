interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  opcoes: { value: string | number; label: string }[];
  erro?: string;
}

export function Select({ label, opcoes, erro, id, ...props }: SelectProps) {
  const selectId = id ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="mb-4">
      <label htmlFor={selectId} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <select
        id={selectId}
        className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          erro ? "border-red-500" : "border-gray-300"
        }`}
        {...props}
      >
        <option value="">Seleccione...</option>
        {opcoes.map((op) => (
          <option key={op.value} value={op.value}>
            {op.label}
          </option>
        ))}
      </select>
      {erro && <p className="mt-1 text-sm text-red-600">{erro}</p>}
    </div>
  );
}
