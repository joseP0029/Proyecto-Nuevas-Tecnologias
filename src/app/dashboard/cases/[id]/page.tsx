import { CaseService } from "@/services/caseService";
import { CaseDetail } from "./CaseDetail";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { notFound } from "next/navigation";
import { StudentService } from "@/services/studentService";

export const dynamic = "force-dynamic";

export default async function CaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  
  const { id } = await params;
  const caseData = await CaseService.getCaseById(id);
  if (!caseData) return notFound();

  const allAvailableStudents = await StudentService.getStudents();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <CaseDetail 
        initialData={caseData} 
        currentUserId={session?.user?.id || ""} 
        availableStudents={allAvailableStudents}
      />
    </div>
  );
}
