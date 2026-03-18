import { UserService } from "@/services/userService";
import { UserList } from "./UserList";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const users = await UserService.getUsers();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Gestión de Usuarios</h1>
          <p className="text-slate-500 text-sm mt-1">Administración de acceso para Comité y Administradores.</p>
        </div>
      </div>

      <UserList initialUsers={users} />
    </div>
  );
}
