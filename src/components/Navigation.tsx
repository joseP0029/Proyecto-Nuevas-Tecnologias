"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Home, Users, GraduationCap, FolderOpen, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import clsx from "clsx";

export function Navigation() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  const isAdmin = session?.user?.role === "ADMIN";

  const navItems = [
    { label: "Inicio", href: "/dashboard", icon: Home },
    { label: "Casos", href: "/dashboard/cases", icon: FolderOpen },
    { label: "Estudiantes", href: "/dashboard/students", icon: GraduationCap },
  ];

  if (isAdmin) {
    navItems.push({ label: "Usuarios", href: "/dashboard/users", icon: Users });
  }

  return (
    <>
      <div className="md:hidden flex items-center justify-between bg-white border-b px-4 py-3 sticky top-0 z-20">
        <div className="font-bold text-xl text-blue-600 flex items-center gap-2">
          <div className="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-md">
            C
          </div>
          SGCCE
        </div>
        <button onClick={() => setIsOpen(!isOpen)} className="text-slate-500">
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={clsx(
        "fixed inset-y-0 left-0 bg-white border-r w-64 flex flex-col transition-transform duration-300 z-40 md:translate-x-0 md:static",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 border-b hidden md:block">
          <div className="font-bold text-2xl text-blue-600 flex items-center gap-2">
            <div className="bg-blue-600 text-white w-10 h-10 rounded-full flex items-center justify-center text-lg shadow-md shadow-blue-200">
              C
            </div>
            SGCCE
          </div>
          <p className="text-xs text-slate-500 mt-2 font-medium">Gestión de Convivencia</p>
        </div>

        <div className="p-4 border-b bg-slate-50 md:bg-white flex-shrink-0">
          <p className="text-sm font-semibold text-slate-800 line-clamp-1">
            {session?.user?.name || "Usuario"}
          </p>
          <p className="text-xs text-slate-500 mt-0.5 px-2 py-0.5 bg-slate-200 rounded-full inline-block font-medium">
            {isAdmin ? "Administrador" : "Comité"}
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={clsx(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className={clsx("w-5 h-5", isActive ? "text-blue-600" : "text-slate-400")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t mt-auto">
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 w-full transition-colors"
          >
            <LogOut className="w-5 h-5 text-red-500" />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
}
