import { MotoristaSidebar } from "@/components/MotoristaSidebar";

export default function MotoristaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-100">
      <MotoristaSidebar />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
