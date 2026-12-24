"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

export default function CourseDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enrolling, setEnrolling] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiRequest(`/courses/${id}`)
      .then((data) => setCourse(data.course || data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleEnroll = async () => {
    if (!user) {
      router.push(`/login?next=/courses/${id}`);
      return;
    }

    setError("");
    setMessage("");
    setEnrolling(true);

    try {
      await apiRequest("/enrollments", {
        method: "POST",
        body: JSON.stringify({ courseId: id }),
      });
      setMessage("Enrollment created! Redirecting to your dashboard...");
      setTimeout(() => router.push("/dashboard"), 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return <p className="py-16 text-center text-neutral-400">Loading course...</p>;
  }

  if (error && !course) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-red-800 bg-red-950/60 p-6 text-center text-red-300">
        <p>{error}</p>
        <Link href="/courses" className="mt-4 inline-block text-sm text-emerald-400 hover:underline">
          ← Back to courses
        </Link>
      </div>
    );
  }

  if (!course) return null;

  const seatsLeft = Math.max(0, (course.seats || 0) - (course.enrolledCount || 0));
  const isFull = seatsLeft <= 0;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/courses" className="inline-block text-sm text-neutral-400 hover:text-white">
        ← Back to courses
      </Link>

      <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-8">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="rounded bg-neutral-800 px-2.5 py-1 text-emerald-400">
            {course.category}
          </span>
          <span className="rounded bg-neutral-800 px-2.5 py-1 text-neutral-300">
            {course.level}
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-bold text-white">{course.title}</h1>
        <p className="mt-2 text-sm text-neutral-400">
          Instructor: <span className="text-neutral-200">{course.instructor?.name || "SkillBridge Instructor"}</span>
        </p>

        <p className="mt-6 leading-relaxed text-neutral-300">{course.description}</p>

        <div className="mt-8 grid gap-4 rounded-xl border border-neutral-800 bg-neutral-950 p-5 sm:grid-cols-3">
          <div>
            <p className="text-xs text-neutral-400">Price</p>
            <p className="mt-1 text-xl font-bold text-emerald-400">৳{course.price}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-400">Seats Available</p>
            <p className="mt-1 text-xl font-semibold text-white">
              {seatsLeft} / {course.seats}
            </p>
          </div>
          <div className="flex items-center">
            {user && user.role !== "student" ? (
              <p className="text-xs text-neutral-400">
                Only students can enroll in courses.
              </p>
            ) : (
              <button
                onClick={handleEnroll}
                disabled={isFull || enrolling}
                className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-600 disabled:opacity-50"
              >
                {isFull ? "Seats Full" : enrolling ? "Enrolling..." : "Enroll Now"}
              </button>
            )}
          </div>
        </div>

        {message && (
          <div className="mt-4 rounded-lg border border-emerald-800 bg-emerald-950/60 px-4 py-2.5 text-sm text-emerald-300">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-lg border border-red-800 bg-red-950/60 px-4 py-2.5 text-sm text-red-300">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}