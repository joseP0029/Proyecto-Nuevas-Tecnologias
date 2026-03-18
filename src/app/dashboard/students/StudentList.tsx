"use client";

import { useState } from "react";
import { Student } from "@prisma/client";
import { createStudentAction, updateStudentAction, deactivateStudentAction, importStudentsAction } from "./actions";
import { Plus, Upload, Edit2, Archive, CheckCircle2, AlertCircle, X } from "lucide-react";
import Papa from "papaparse";
import clsx from "clsx";

export function StudentList({ initialStudents }: { initialStudents: Student[] }) {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  
  const [formData, setFormData] = useState({ identification: "", fullname: "", grade: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const res = editingStudent
      ? await updateStudentAction(editingStudent.id, formData)
      : await createStudentAction(formData);

    if (res.success && res.student) {
      if (editingStudent) {
        setStudents(students.map(s => s.id === editingStudent.id ? res.student! : s));
        setMessage({ type: "success", text: "Estudiante actualizado correctamente." });
      } else {
        setStudents([res.student, ...students]);
        setMessage({ type: "success", text: "Estudiante registrado correctamente." });
      }
      closeModal();
    } else {
      setMessage({ type: "error", text: res.error || "Error en la operación." });
    }
    setLoading(false);
  };

  const handleDeactivate = async (id: string, name: string) => {
    if (confirm(`¿Estás seguro de desactivar al estudiante ${name}?\nYa no aparecerá en búsquedas, pero se mantendrá su historial.`)) {
      const res = await deactivateStudentAction(id);
      if (res.success) {
        setStudents(students.map(s => s.id === id ? { ...s, active: false } : s));
      } else {
        alert("Error al desactivar: " + res.error);
      }
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingStudent(null);
    setFormData({ identification: "", fullname: "", grade: "" });
  };

  const openEdit = (student: Student) => {
    setEditingStudent(student);
    setFormData({
      identification: student.identification,
      fullname: student.fullname,
      grade: student.grade,
    });
    setIsModalOpen(true);
  };

  // Logica Importación
  const [file, setFile] = useState<File | null>(null);
  const [importResults, setImportResults] = useState<{ errors: string[]; success: number; } | null>(null);
  
  const handleImport = async () => {
    if (!file) return;
    setLoading(true);
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        // Validación básica
        const data = results.data as any[];
        const mapped = data.map(row => ({
          identification: row.identificacion || row.identification || row.ID || "",
          fullname: row.nombre || row.fullname || row.name || "",
          grade: row.grado || row.grade || "",
        })).filter(r => r.identification && r.fullname);

        if (mapped.length === 0) {
          setMessage({ type: "error", text: "Formato de archivo inválido. Asegúrese de tener las columnas: identificacion, nombre, grado." });
          setLoading(false);
          return;
        }

        const res = await importStudentsAction(JSON.stringify(mapped));
        if (res.success && res.result) {
          setImportResults({ errors: res.result.errors, success: res.result.successCount });
          // Ideally, we'd refetch or rely on revalidatePath, 
          // but since it's a client state, we can prompt a page reload or just show messages.
        } else {
          setMessage({ type: "error", text: res.error || "Error de importación." });
        }
        setLoading(false);
      }
    });
  };

  return (
    <>
      {message && (
        <div className={clsx("p-4 rounded-xl flex items-center justify-between", message.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700")}>
          <div className="flex items-center gap-3">
            {message.type === "success" ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            {message.text}
          </div>
          <button onClick={() => setMessage(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      {importResults && (
        <div className="p-4 bg-blue-50 text-blue-800 rounded-xl space-y-2">
          <p className="font-medium">Resultados de importación:</p>
          <ul className="list-disc pl-5 text-sm">
            <li>Estudiantes importados: {importResults.success}</li>
            <li>Errores: {importResults.errors.length}</li>
          </ul>
          {importResults.errors.length > 0 && (
            <div className="mt-2 max-h-32 overflow-y-auto text-xs bg-white p-2 border border-blue-100 rounded">
              {importResults.errors.map((e, idx) => <p key={idx} className="text-red-500">{e}</p>)}
            </div>
          )}
          <button onClick={() => window.location.reload()} className="mt-2 text-sm underline font-medium text-blue-700">Recargar lista</button>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-end gap-3 flex-wrap">
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Importar CSV
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nuevo Estudiante
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm">
                <th className="px-6 py-4 font-medium">Identificación</th>
                <th className="px-6 py-4 font-medium">Nombre Completo</th>
                <th className="px-6 py-4 font-medium">Grado</th>
                <th className="px-6 py-4 font-medium">Estado</th>
                <th className="px-6 py-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((student) => (
                <tr key={student.id} className={clsx("hover:bg-slate-50 transition-colors", !student.active && "opacity-50")}>
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">{student.identification}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">{student.fullname}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{student.grade}</td>
                  <td className="px-6 py-4 text-sm">
                    {student.active ? (
                      <span className="bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-medium">Activo</span>
                    ) : (
                      <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full text-xs font-medium">Inactivo</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-right space-x-2">
                    {student.active && (
                      <>
                        <button
                          onClick={() => openEdit(student)}
                          title="Editar"
                          className="text-slate-400 hover:text-blue-600 transition-colors p-1"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeactivate(student.id, student.fullname)}
                          title="Desactivar"
                          className="text-slate-400 hover:text-red-600 transition-colors p-1"
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500 text-sm">
                    No hay estudiantes registrados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal CRUD */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-slate-900 mb-6">
              {editingStudent ? "Editar Estudiante" : "Nuevo Estudiante"}
            </h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Identificación</label>
                <input
                  type="text"
                  required
                  value={formData.identification}
                  onChange={e => setFormData({ ...formData, identification: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow text-slate-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nombre Completo</label>
                <input
                  type="text"
                  required
                  value={formData.fullname}
                  onChange={e => setFormData({ ...formData, fullname: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow text-slate-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Grado</label>
                <input
                  type="text"
                  required
                  value={formData.grade}
                  onChange={e => setFormData({ ...formData, grade: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow text-slate-900"
                  placeholder="Ej: 10A, 11B"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-70"
                >
                  {loading ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Importación CSV */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Importar Estudiantes (CSV)</h3>
            <p className="text-sm text-slate-500 mb-6">
              Sube un archivo .csv con las columnas: <strong className="font-semibold text-slate-700">identificacion, nombre, grado</strong>.
            </p>
            
            <input 
              type="file" 
              accept=".csv"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-slate-900 border border-slate-300 rounded-lg cursor-pointer bg-slate-50"
            />

            <div className="pt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsImportModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleImport}
                disabled={loading || !file}
                className="px-4 py-2 bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-900 transition-colors disabled:opacity-70"
              >
                {loading ? "Procesando..." : "Subir archivo"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
