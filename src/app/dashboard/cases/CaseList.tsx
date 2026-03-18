"use client";

import { useState } from "react";
import { createCaseAction } from "./actions";
import { Plus, Search, Filter, Eye, AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import clsx from "clsx";
import { useRouter } from "next/navigation";

export function CaseList({ initialCases, students, currentUserId }: { initialCases: any[], students: any[], currentUserId: string }) {
  const router = useRouter();
  const [cases, setCases] = useState(initialCases);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Filters State
  const [statusFilter, setStatusFilter] = useState("");
  const [searchFilter, setSearchFilter] = useState("");

  // Create Form State
  const [description, setDescription] = useState("");
  const [type, setType] = useState("Leve");
  const [date, setDate] = useState("");
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  
  const filteredCases = cases.filter(c => {
    const matchStatus = statusFilter ? c.status === statusFilter : true;
    const searchString = `${c.caseNumber} ${c.description} ${c.students.map((s:any) => s.student.fullname).join(" ")}`.toLowerCase();
    const matchSearch = searchFilter ? searchString.includes(searchFilter.toLowerCase()) : true;
    return matchStatus && matchSearch;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "OPEN": return <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded-md text-xs font-semibold">Abierto</span>;
      case "IN_PROGRESS": return <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-md text-xs font-semibold">En Proceso</span>;
      case "CLOSED": return <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded-md text-xs font-semibold">Cerrado</span>;
      default: return null;
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if(selectedStudents.length === 0) {
      setMessage({ type: "error", text: "Debe vincular al menos un estudiante al caso." });
      return;
    }
    
    setLoading(true);
    const res = await createCaseAction({
      description,
      type,
      date: new Date(date),
      studentIds: selectedStudents,
      creatorId: currentUserId
    });

    if (res.success && res.case) {
      // Optimizamos redireccionando al nuevo caso
      router.push(`/dashboard/cases/${res.case.id}`);
    } else {
      setMessage({ type: "error", text: res.error || "Error al crear caso." });
      setLoading(false);
    }
  };

  const handleStudentSelect = (studentId: string) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) ? prev.filter(id => id !== studentId) : [...prev, studentId]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div className="flex flex-1 items-center gap-3 w-full">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Buscar por descripción o estudiante..."
              value={searchFilter}
              onChange={e => setSearchFilter(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow text-slate-900"
            />
          </div>
          <div className="relative">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="pl-4 pr-10 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow appearance-none text-slate-900"
            >
              <option value="">Todos los Estados</option>
              <option value="OPEN">Abiertos</option>
              <option value="IN_PROGRESS">En Proceso</option>
              <option value="CLOSED">Cerrados</option>
            </select>
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
        
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 w-full md:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          Registrar Caso
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm">
                <th className="px-6 py-4 font-medium">No. Caso</th>
                <th className="px-6 py-4 font-medium">Fecha</th>
                <th className="px-6 py-4 font-medium">Descripción breve</th>
                <th className="px-6 py-4 font-medium">Estudiantes Vinculados</th>
                <th className="px-6 py-4 font-medium">Estado</th>
                <th className="px-6 py-4 font-medium text-right">Ver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCases.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-semibold text-slate-900">{c.caseNumber}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{new Date(c.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-sm text-slate-700 max-w-xs truncate">{c.description}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    <div className="flex flex-wrap gap-1">
                      {c.students.map((assoc:any) => (
                        <span key={assoc.student.id} className="bg-slate-100 px-2 py-0.5 rounded text-xs">
                          {assoc.student.fullname}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">{getStatusBadge(c.status)}</td>
                  <td className="px-6 py-4 text-sm text-right">
                    <Link href={`/dashboard/cases/${c.id}`} className="inline-flex text-slate-400 hover:text-blue-600 transition-colors p-1">
                      <Eye className="w-5 h-5" />
                    </Link>
                  </td>
                </tr>
              ))}
              {filteredCases.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500 text-sm">
                    No se encontraron casos que coincidan con los filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex flex-col items-center justify-center p-4 z-50 animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl p-6 my-auto max-h-[90vh] flex flex-col">
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex-shrink-0">Nuevo Caso de Convivencia</h3>
            
            {message && (
              <div className={clsx("p-3 rounded-lg mb-4 text-sm font-medium flex-shrink-0", message.type === "error" ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600")}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4 overflow-y-auto pr-2 flex-1">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Fecha del Incidente</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Tipo de Falta</label>
                  <select
                    required
                    value={type}
                    onChange={e => setType(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900"
                  >
                    <option value="Leve (Tipo I)">Leve (Tipo I)</option>
                    <option value="Grave (Tipo II)">Grave (Tipo II)</option>
                    <option value="Gravísima (Tipo III)">Gravísima (Tipo III)</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Descripción de los hechos</label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none text-slate-900"
                  placeholder="Relato descriptivo de la incidencia..."
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Estudiantes Vinculados (Mínimo 1)</label>
                <div className="border border-slate-200 rounded-lg p-3 max-h-40 overflow-y-auto space-y-2 bg-slate-50">
                  {students.filter(s => s.active).map(student => (
                    <label key={student.id} className="flex items-center gap-3 p-2 bg-white rounded border border-slate-100 shadow-sm cursor-pointer hover:border-blue-300 transition-colors">
                      <input 
                        type="checkbox" 
                        checked={selectedStudents.includes(student.id)}
                        onChange={() => handleStudentSelect(student.id)}
                        className="w-4 h-4 text-blue-600 rounded border-slate-300"
                      />
                      <span className="text-sm font-medium text-slate-700 flex-1">{student.fullname}</span>
                      <span className="text-xs text-slate-500 bg-slate-100 px-2 rounded-full">{student.grade}</span>
                    </label>
                  ))}
                  {students.filter(s => s.active).length === 0 && (
                    <p className="text-sm text-slate-500 text-center py-2">No hay estudiantes activos para vincular.</p>
                  )}
                </div>
              </div>

            </form>
            
            <div className="pt-6 flex justify-end gap-3 border-t mt-4 flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                onClick={handleCreate}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-70"
              >
                {loading ? "Registrando..." : "Registrar Caso"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
