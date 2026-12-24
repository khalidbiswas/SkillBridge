"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

const CATEGORIES = [
  "",
  "Web Development",
  "Programming",
  "Data Science",
  "UI/UX Design",
  "DevOps",
];

const LEVELS = ["", "Beginner", "Intermediate", "Advanced"];

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const limit = 6;

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (category) params.set("category", category);
      if (level) params.set("level", level);
      if (sort) params.set("sort", sort);
      params.set("page", String(page));
      params.set("limit", String(limit));

      try {
        const data = await apiRequest(`/courses?${params.toString()}`);
        setCourses(data.courses || []);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchCourses, 300);
    return () => clearTimeout(timer);
  }, [search, category, level, sort, page]);

  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-neutral-800 pb-6">
        <h1 className="text-3xl font-bold text-white">Explore Courses</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Browse structured courses and enroll directly online.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="text"
          value={search}
          onChange={handleFilterChange(setSearch)}
          placeholder="Search courses..."
          className="rounded-lg border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-emerald-600 focus:outline-none"
        />

        <select
          value={category}
          onChange={handleFilterChange(setCategory)}
          className="rounded-lg border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-600 focus:outline-none"
        >
          <option value="">All Categories</option>
          {CATEGORIES.filter(Boolean).map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={level}
          onChange={handleFilterChange(setLevel)}
          className="rounded-lg border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-600 focus:outline-none"
        >
          <option value="">All Levels</option>
          {LEVELS.filter(Boolean).map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={handleFilterChange(setSort)}
          className="rounded-lg border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-600 focus:outline-none"
        >
          <option value="newest">Newest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {/* Error State */}
      {error && (
        <div className="rounded-lg border border-red-800 bg-red-950/60 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Loading / Empty / Grid */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-xl border border-neutral-800 bg-neutral-900"
            />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-xl border border-neutral-800 bg-neutral-900 py-14 text-center">
          <p className="text-neutral-300">No courses found.</p>
          <button
            onClick={() => {
              setSearch("");
              setCategory("");
              setLevel("");
              setSort("newest");
              setPage(1);
            }}
            className="mt-3 text-sm text-emerald-400 hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const seatsLeft = Math.max(0, (course.seats || 0) - (course.enrolledCount || 0));
            return (
              <div
                key={course._id}
                className="flex flex-col justify-between rounded-xl border border-neutral-800 bg-neutral-900 p-5 transition hover:border-emerald-700"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded bg-neutral-800 px-2 py-0.5 text-emerald-400">
                      {course.category}
                    </span>
                    <span className="text-neutral-400">{course.level}</span>
                  </div>
                  <h2 className="mt-3 text-lg font-semibold text-white">
                    {course.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm text-neutral-400">
                    {course.description}
                  </p>
                </div>

                <div className="mt-5 space-y-3 border-t border-neutral-800 pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-emerald-400">
                      ৳{course.price}
                    </span>
                    <span className="text-xs text-neutral-400">
                      {seatsLeft > 0 ? `${seatsLeft} seats left` : "Full"}
                    </span>
                  </div>
                  <Link
                    href={`/courses/${course._id}`}
                    className="block w-full rounded-lg bg-emerald-700 py-2 text-center text-sm font-medium text-white transition hover:bg-emerald-600"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-4">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-neutral-700 px-4 py-1.5 text-sm text-neutral-200 hover:border-neutral-500 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-neutral-400">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-neutral-700 px-4 py-1.5 text-sm text-neutral-200 hover:border-neutral-500 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}