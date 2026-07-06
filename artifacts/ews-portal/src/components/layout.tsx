import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { 
  Building, 
  LogOut, 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  FileSpreadsheet,
  AlertTriangle
} from "lucide-react";
import { useLogout, useGetMe } from "@workspace/api-client-react";
import { Button } from "./ui/button";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { data: user } = useGetMe();
  const [, setLocation] = useLocation();
  const logout = useLogout();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        setLocation("/login");
      }
    });
  };

  if (!user) return null;

  return (
    <div className="min-h-screen flex w-full bg-background text-foreground">
      {/* Sidebar */}
      <div className="w-64 bg-sidebar border-r border-sidebar-border text-sidebar-foreground flex flex-col hidden md:flex shrink-0">
        <div className="h-16 px-6 flex items-center border-b border-sidebar-border bg-sidebar-accent/30">
          <Building className="h-5 w-5 text-sidebar-primary mr-3" />
          <span className="font-bold text-sm tracking-wide uppercase text-sidebar-primary-foreground">NUC EWS</span>
        </div>
        
        <div className="flex-1 py-6 flex flex-col gap-1 px-4">
          <div className="text-xs font-semibold text-sidebar-foreground/50 mb-2 uppercase tracking-wider">Menu</div>
          
          {user.role === "admin" && (
            <>
              <Link href="/admin" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sm font-medium transition-colors">
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Link>
            </>
          )}

          {user.role === "lecturer" && (
            <>
              <Link href="/lecturer" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sm font-medium transition-colors">
                <FileSpreadsheet className="h-4 w-4" /> Course Uploads
              </Link>
            </>
          )}

          {user.role === "student" && (
            <>
              <Link href="/student" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sm font-medium transition-colors">
                <AlertTriangle className="h-4 w-4" /> Risk Status
              </Link>
            </>
          )}
        </div>

        <div className="p-4 border-t border-sidebar-border bg-sidebar-accent/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-8 w-8 rounded bg-sidebar-primary/20 flex items-center justify-center text-sidebar-primary font-bold">
              {user.name.charAt(0)}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold truncate w-36">{user.name}</span>
              <span className="text-xs text-sidebar-foreground/60 capitalize">{user.role}</span>
            </div>
          </div>
          <Button 
            variant="outline" 
            className="w-full justify-start text-sidebar-foreground border-sidebar-border hover:bg-sidebar-accent hover:text-white"
            onClick={handleLogout}
            disabled={logout.isPending}
          >
            <LogOut className="h-4 w-4 mr-2" /> Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b bg-card flex items-center px-6 md:px-8 justify-between sticky top-0 z-10">
          <h1 className="font-semibold text-lg text-foreground">
            {user.role === "admin" ? "Institutional Overview" : user.role === "lecturer" ? "Lecturer Workspace" : "Student Dashboard"}
          </h1>
        </header>
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
