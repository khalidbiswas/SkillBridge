import Link from "next/link";

export default function HomePage() {
  return (
    <section className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
      <span className="rounded-full border border-emerald-800 bg-emerald-950/60 px-3 py-1 text-xs font-medium text-emerald-400">
        Course Enrollment Platform
      </span>

      <h1 className="mt-5 max-w-2xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
        Welcome to <span className="text-emerald-400">SkillBridge</span>
      </h1>

      <p className="mt-4 max-w-xl text-sm text-neutral-400 sm:text-base">
        Browse curated courses, enroll securely with SSLCommerz, and manage
        learning from dedicated Student, Instructor, and Admin dashboards.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/courses"
          className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-600"
        >
          Browse Courses
        </Link>
        <Link
          href="/dashboard"
          className="rounded-lg border border-neutral-700 px-5 py-2.5 text-sm font-medium text-neutral-200 transition hover:border-neutral-500"
        >
          Go to Dashboard
        </Link>
        <Link
          href="/login"
          className="rounded-lg border border-neutral-800 bg-neutral-900 px-5 py-2.5 text-sm font-medium text-neutral-300 transition hover:border-neutral-600"
        >
          Login
        </Link>
      </div>
    </section>
  );
}