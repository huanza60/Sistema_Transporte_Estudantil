import { EstudanteSidebar } from "@/components/EstudanteSidebar";

export default function EstudanteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-100">
      <EstudanteSidebar />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
