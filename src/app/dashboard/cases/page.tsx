import { CaseService } from "@/services/caseService";
import { StudentService } from "@/services/studentService";
import { CaseList } from "./CaseList";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function CasesPage({ searchParams }: { searchParams: Promise<{ status?: string; student?: string }> }) {
  const session = await getServerSession(authOptions);
  
  const resolvedSearchParams = await searchParams;
  
  const cases = await CaseService.getCases(
    session?.user?.role as string,
    session?.user?.id as string,
    {
      status: resolvedSearchParams.status,
      studentId: resolvedSearchParams.student,
    }
  );

  const students = await StudentService.getStudents();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Registro de Casos</h1>
          <p className="text-slate-500 text-sm mt-1">Directorio y seguimiento de incidencias de convivencia.</p>
        </div>
      </div>

      <CaseList 
        initialCases={cases} 
        students={students} 
        currentUserId={session?.user?.id || ""} 
      />
    </div>
  );
}
