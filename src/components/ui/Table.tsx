interface Coluna {
  key: string;
  header: string;
  render?: (item: Record<string, unknown>) => React.ReactNode;
}

interface TableProps {
  colunas: Coluna[];
  dados: Record<string, unknown>[];
  acoes?: (item: Record<string, unknown>) => React.ReactNode;
}

export function Table({ colunas, dados, acoes }: TableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {colunas.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                {col.header}
              </th>
            ))}
            {acoes && (
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acções
              </th>
            )}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {dados.length === 0 ? (
            <tr>
              <td
                colSpan={colunas.length + (acoes ? 1 : 0)}
                className="px-4 py-8 text-center text-gray-500"
              >
                Nenhum registo encontrado
              </td>
            </tr>
          ) : (
            dados.map((item, idx) => (
              <tr key={idx} className="hover:bg-gray-50">
                {colunas.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-sm text-gray-700">
                    {col.render ? col.render(item) : String(item[col.key] ?? "")}
                  </td>
                ))}
                {acoes && (
                  <td className="px-4 py-3 text-sm text-right">{acoes(item)}</td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
