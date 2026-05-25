interface CardProps {
  titulo: string;
  valor: string | number;
  icone?: React.ReactNode;
  cor?: string;
}

export function Card({ titulo, valor, icone, cor = "blue" }: CardProps) {
  const cores: Record<string, string> = {
    blue: "bg-blue-50 border-blue-200 text-blue-800",
    green: "bg-green-50 border-green-200 text-green-800",
    yellow: "bg-yellow-50 border-yellow-200 text-yellow-800",
    red: "bg-red-50 border-red-200 text-red-800",
    purple: "bg-purple-50 border-purple-200 text-purple-800",
  };

  return (
    <div className={`rounded-lg border p-4 ${cores[cor] ?? cores.blue}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-75">{titulo}</p>
          <p className="text-2xl font-bold mt-1">{valor}</p>
        </div>
        {icone && <div className="text-3xl opacity-50">{icone}</div>}
      </div>
    </div>
  );
}
