import { StudentService } from "@/services/studentService";
import { StudentList } from "./StudentList";

export const dynamic = "force-dynamic";

export default async function StudentsPage() {
  const students = await StudentService.getStudents();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Directorio de Estudiantes</h1>
          <p className="text-slate-500 text-sm mt-1">Gestión de estudiantes individuales y registro masivo.</p>
        </div>
      </div>

      <StudentList initialStudents={students} />
    </div>
  );
}
