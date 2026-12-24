"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-neutral-800 bg-neutral-950/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold tracking-tight text-white">
          Skill<span className="text-emerald-500">Bridge</span>
        </Link>

        <div className="flex items-center gap-6 text-sm">
          <Link href="/courses" className="text-neutral-300 hover:text-white transition">
            Courses
          </Link>

          {!loading && user ? (
            <>
              <Link
                href="/dashboard"
                className="text-neutral-300 hover:text-white transition"
              >
                Dashboard
              </Link>
              <span className="hidden rounded-full bg-neutral-800 px-2.5 py-0.5 text-xs capitalize text-emerald-400 sm:inline">
                {user.role}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-neutral-700 px-3 py-1.5 text-neutral-200 hover:border-neutral-500 hover:text-white transition"
              >
                Logout
              </button>
            </>
          ) : (
            !loading && (
              <>
                <Link
                  href="/login"
                  className="text-neutral-300 hover:text-white transition"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg bg-emerald-700 px-4 py-1.5 font-medium text-white hover:bg-emerald-600 transition"
                >
                  Register
                </Link>
              </>
            )
          )}
        </div>
      </div>
    </nav>
  );
}