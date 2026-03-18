import { Navigation } from "@/components/Navigation";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50 flex-col md:flex-row">
      <Navigation />
      <main className="flex-1 flex flex-col p-4 md:p-8 overflow-y-auto max-h-screen">
        <div className="w-full max-w-6xl mx-auto space-y-6 pb-20 md:pb-8">
          {children}
        </div>
      </main>
    </div>
  );
}
