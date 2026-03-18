"use client";

import { useState } from "react";
import { 
  updateCaseStatusAction, 
  addStudentToCaseAction, 
  addFollowUpAction, 
  addMeasureAction, 
  addEvidenceAction 
} from "../actions";
import { ArrowLeft, Clock, Paperclip, CheckCircle2, AlertCircle, Plus } from "lucide-react";
import Link from "next/link";
import clsx from "clsx";

export function CaseDetail({ initialData, currentUserId, availableStudents }: { initialData: any, currentUserId: string, availableStudents: any[] }) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Status Change State
  const [newStatus, setNewStatus] = useState(data.status);
  const [justification, setJustification] = useState("");

  // Action states
  const [trackingDesc, setTrackingDesc] = useState("");
  const [tDate, setTDate] = useState("");

  const [measureType, setMeasureType] = useState("Llamado de atención");
  const [measureDesc, setMeasureDesc] = useState("");
  const [mStudent, setMStudent] = useState("");
  const [mDate, setMDate] = useState("");

  // Evidence state
  const [fileObj, setFileObj] = useState<File | null>(null);
  const [evDesc, setEvDesc] = useState("");

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await updateCaseStatusAction(data.id, newStatus, currentUserId, justification);
    if (res.success) {
      setMessage({ type: "success", text: "Estado actualizado correctamente." });
      setJustification("");
      // Refresh local copy is difficult for full nested tree, page refresh is better 
      window.location.reload();
    } else {
      setMessage({ type: "error", text: res.error });
      setLoading(false);
    }
  };

  const handleAddFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await addFollowUpAction(data.id, currentUserId, trackingDesc, new Date(tDate));
    if (res.success) window.location.reload();
    else { setMessage({ type: "error", text: res.error }); setLoading(false); }
  };

  const handleAddMeasure = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await addMeasureAction(data.id, currentUserId, mStudent, measureType, measureDesc, new Date(mDate));
    if (res.success) window.location.reload();
    else { setMessage({ type: "error", text: res.error }); setLoading(false); }
  };

  const handleAddEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!fileObj) return;
    setLoading(true);
    // In a real app we upload the file to S3 or Next API route that saves to disk.
    // For local MVP (RF-17), we simulate the URL upload.
    const fakeUrl = `/uploads/${fileObj.name}`;
    const res = await addEvidenceAction(data.id, currentUserId, fileObj.name, fakeUrl, fileObj.type, evDesc);
    if (res.success) window.location.reload();
    else { setMessage({ type: "error", text: res.error }); setLoading(false); }
  };

  const isClosed = data.status === "CLOSED";

  return (
    <div className="space-y-6">
      <Link href="/dashboard/cases" className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm font-medium transition-colors w-fit">
        <ArrowLeft className="w-4 h-4" />
        Volver al listado
      </Link>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Lado Izquierdo: Info & Acciones */}
        <div className="flex-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{data.caseNumber}</h1>
                <p className="text-slate-500 text-sm">{new Date(data.date).toLocaleDateString()} • Creado por {data.creator.name}</p>
              </div>
              <div className="text-right">
                <span className={clsx(
                  "px-3 py-1 rounded-full text-xs font-bold uppercase",
                  data.status === "OPEN" ? "bg-amber-100 text-amber-700" :
                  data.status === "IN_PROGRESS" ? "bg-blue-100 text-blue-700" :
                  "bg-emerald-100 text-emerald-700"
                )}>
                  {data.status === "OPEN" ? "Abierto" : data.status === "IN_PROGRESS" ? "En Proceso" : "Cerrado"}
                </span>
                <p className="text-xs text-slate-500 mt-2 font-medium bg-slate-100 px-2 py-1 rounded">{data.type}</p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-semibold text-slate-800 mb-2">Descripción de los hechos</h3>
              <p className="text-sm text-slate-600 bg-slate-50 p-4 rounded-lg border border-slate-100 whitespace-pre-wrap">
                {data.description}
              </p>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-semibold text-slate-800 mb-2">Estudiantes Vinculados</h3>
              <div className="flex flex-wrap gap-2">
                {data.students.map((assoc: any) => (
                  <span key={assoc.student.id} className="bg-indigo-50 text-indigo-700 border border-indigo-100 px-3 py-1 rounded text-sm font-medium">
                    {assoc.student.fullname} ({assoc.student.identification})
                  </span>
                ))}
              </div>
            </div>
          </div>

          {!isClosed && (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">Cambiar Estado</h3>
              <form onSubmit={handleUpdateStatus} className="space-y-4">
                <div className="flex gap-4">
                  <select 
                    value={newStatus} 
                    onChange={e => setNewStatus(e.target.value)}
                    className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm text-slate-900"
                  >
                    <option value="OPEN">Abierto</option>
                    <option value="IN_PROGRESS">En Proceso</option>
                    <option value="CLOSED">Cerrado</option>
                  </select>
                  <button disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-70">
                    Actualizar
                  </button>
                </div>
                {newStatus === "CLOSED" && data.status !== "CLOSED" && (
                  <input
                    type="text"
                    required
                    placeholder="Justificación del cierre (Obligatorio)..."
                    value={justification}
                    onChange={e => setJustification(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm text-slate-900"
                  />
                )}
              </form>
            </div>
          )}

          {/* Medidas y Seguimientos... */}
          {!isClosed && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">Registrar Seguimiento</h3>
                <form onSubmit={handleAddFollowup} className="space-y-3">
                  <input type="date" required value={tDate} onChange={e=>setTDate(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg text-slate-900" />
                  <textarea required placeholder="Acción realizada..." value={trackingDesc} onChange={e=>setTrackingDesc(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg resize-none text-slate-900" rows={3}/>
                  <button disabled={loading} className="w-full bg-slate-800 text-white py-2 rounded-lg text-sm font-medium hover:bg-slate-900 transition-colors">Guardar Seguimiento</button>
                </form>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-900 mb-4 border-b pb-2">Aplicar Medida</h3>
                <form onSubmit={handleAddMeasure} className="space-y-3">
                  <select required value={mStudent} onChange={e=>setMStudent(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg text-slate-900">
                    <option value="">Seleccione estudiante...</option>
                    {data.students.map((assoc:any) => <option key={assoc.student.id} value={assoc.student.id}>{assoc.student.fullname}</option>)}
                  </select>
                  <select required value={measureType} onChange={e=>setMeasureType(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg text-slate-900">
                    <option>Llamado de atención</option>
                    <option>Suspensión temporal</option>
                    <option>Trabajo pedagógico</option>
                  </select>
                  <input type="date" required value={mDate} onChange={e=>setMDate(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg text-slate-900" />
                  <input type="text" required placeholder="Descripción..." value={measureDesc} onChange={e=>setMeasureDesc(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg text-slate-900" />
                  <button disabled={loading} className="w-full bg-slate-800 text-white py-2 rounded-lg text-sm font-medium hover:bg-slate-900 transition-colors">Guardar Medida</button>
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Lado Derecho: Historial y Evidencias */}
        <div className="w-full lg:w-1/3 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
             <div className="flex justify-between items-center border-b pb-2 mb-4">
               <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2"><Clock className="w-5 h-5"/> Historial del Caso</h3>
             </div>
             
             <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
               {data.histories.map((hist:any) => (
                 <div key={hist.id} className="relative flex items-start justify-between gap-4">
                   <div className="absolute left-0 w-4 h-4 rounded-full bg-blue-100 border-2 border-blue-600 mt-1"></div>
                   <div className="ml-8">
                     <p className="text-xs text-slate-500 font-medium">{new Date(hist.date).toLocaleString()} • {hist.user.name}</p>
                     <p className="text-sm font-bold text-slate-800">{hist.action}</p>
                     <p className="text-sm text-slate-600 mt-0.5">{hist.description}</p>
                   </div>
                 </div>
               ))}
             </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
             <div className="flex justify-between items-center border-b pb-2 mb-4">
               <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2"><Paperclip className="w-5 h-5"/> Evidencias</h3>
             </div>
             
             {!isClosed && (
               <form onSubmit={handleAddEvidence} className="mb-4 bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-2">
                 <input type="file" required accept=".pdf,.jpg,.png,.docx" onChange={(e) => setFileObj(e.target.files?.[0] || null)} className="w-full text-xs text-slate-900 file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                 <input type="text" placeholder="Descripción corta" value={evDesc} onChange={(e) => setEvDesc(e.target.value)} className="w-full px-2 py-1 text-xs border rounded text-slate-900" />
                 <button disabled={loading} className="text-xs bg-slate-800 text-white w-full py-1.5 rounded font-medium hover:bg-slate-900">Adjuntar Archivo</button>
               </form>
             )}

             <ul className="space-y-2">
               {data.evidences.map((ev:any) => (
                 <li key={ev.id} className="flex justify-between items-center p-2 rounded hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors">
                   <div className="flex-1 min-w-0">
                     <p className="text-sm font-medium text-blue-600 truncate flex items-center gap-1.5">
                       <Paperclip className="w-3.5 h-3.5 flex-shrink-0" />
                       <a href={ev.url} target="_blank">{ev.name}</a>
                     </p>
                     {ev.description && <p className="text-xs text-slate-500 truncate">{ev.description}</p>}
                   </div>
                   <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{new Date(ev.uploadedAt).toLocaleDateString()}</span>
                 </li>
               ))}
               {data.evidences.length === 0 && <p className="text-sm text-slate-500 text-center py-2">No hay evidencias adjuntas</p>}
             </ul>
          </div>

        </div>
      </div>
    </div>
  );
}
