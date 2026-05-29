import { Outlet, Link, useLocation } from "react-router-dom";

import {
  Home,
  Cpu,
  Sprout,
  Droplets,
  LogOut
} from "lucide-react";

import { base44 } from "@/api/Client";

// =========================
// NAV ITEMS
// =========================

const navItems = [

  {
    path: "/",
    label: "Início",
    icon: Home
  },

  {
    path: "/sistemas",
    label: "Sistemas",
    icon: Cpu
  },

  {
    path: "/plantios",
    label: "Plantios",
    icon: Sprout
  },

  {
    path: "/irrigacao",
    label: "Irrigação",
    icon: Droplets
  },
];

// =========================
// COMPONENT
// =========================

export default function Layout() {

  const location = useLocation();

  // =========================
  // LOGOUT
  // =========================

  const handleLogout = async () => {

    try {

      await base44.auth.logout();

      window.location.href = "/login";

    } catch (error) {

      console.error(error);
    }
  };

  // =========================
  // PAGE
  // =========================

  return (

    <div className="min-h-screen bg-background flex flex-col">

      {/* HEADER */}

      <header className="bg-primary text-primary-foreground px-4 py-3 flex items-center justify-between shadow-md">

        <div className="flex items-center gap-2">


          <h1 className="text-xl font-bold tracking-tight">
            Smart Sertão
          </h1>

        </div>

        <button
          onClick={handleLogout}
          className="p-2 rounded-lg hover:bg-white/20 transition-colors"
          title="Sair"
        >

          <LogOut className="h-5 w-5" />

        </button>

      </header>

      {/* MAIN */}

      <main className="flex-1 p-4 pb-24 max-w-2xl mx-auto w-full">

        <Outlet />

      </main>

      {/* BOTTOM NAV */}

      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg">

        <div className="flex justify-around max-w-2xl mx-auto">

          {navItems.map(({
            path,
            label,
            icon: Icon
          }) => {

            const active =
              location.pathname === path;

            return (

              <Link
                key={path}
                to={path}
                className={`flex flex-col items-center py-2 px-3 text-xs font-medium transition-colors ${active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
                  }`}
              >

                <Icon
                  className={`h-6 w-6 mb-0.5 ${active
                    ? "text-primary"
                    : ""
                    }`}
                />

                {label}

              </Link>
            );
          })}

        </div>

      </nav>

    </div>
  );
}