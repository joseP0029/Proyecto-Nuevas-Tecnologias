import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { FolderOpen, Users, GraduationCap, Clock, Activity } from "lucide-react";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  const baseCaseWhere = session?.user?.role === "ADMIN" ? {} : { creatorId: session?.user?.id };

  const activeCasesCount = await prisma.case.count({
    where: {
      ...baseCaseWhere,
      status: {
        in: ["OPEN", "IN_PROGRESS"],
      },
    },
  });

  const totalCasesCount = await prisma.case.count({
    where: baseCaseWhere
  });

  const activeStudentsCount = await prisma.student.count({
    where: { active: true },
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Panel de Control</h1>
          <p className="text-slate-500 mt-1">Resumen general del sistema de convivencia. ¡Hola, {session?.user?.name?.split(" ")[0]}!</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="bg-blue-100 p-4 rounded-xl text-blue-600 border border-blue-200">
            <FolderOpen className="w-8 h-8" />
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Total de Casos</p>
            <h3 className="text-3xl font-bold text-slate-800">{totalCasesCount}</h3>
            <Link href="/dashboard/cases" className="text-sm text-blue-600 hover:underline font-medium mt-1 inline-block">
              Gestionar casos
            </Link>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="bg-indigo-100 p-4 rounded-xl text-indigo-600 border border-indigo-200">
            <GraduationCap className="w-8 h-8" />
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Estudiantes Activos</p>
            <h3 className="text-3xl font-bold text-slate-800">{activeStudentsCount}</h3>
            <Link href="/dashboard/students" className="text-sm text-indigo-600 hover:underline font-medium mt-1 inline-block">
              Ver directorio
            </Link>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-500/30 flex items-center gap-4 hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-bl-full -z-10 opacity-50"></div>
          <div className="bg-emerald-100 p-4 rounded-xl text-emerald-600 border border-emerald-200 shadow-sm shadow-emerald-100">
            <Activity className="w-8 h-8" />
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium uppercase tracking-wider text-[11px] mb-0.5">Atención Prioritaria</p>
            <p className="text-slate-800 text-sm font-bold">Casos Activos</p>
            <h3 className="text-4xl font-black text-emerald-600 my-1">{activeCasesCount}</h3>
            <Link href="/dashboard/cases" className="text-xs text-emerald-700 hover:text-emerald-800 hover:underline font-semibold flex items-center gap-1">
              Hacer seguimiento &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
