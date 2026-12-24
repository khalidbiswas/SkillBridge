"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";

const INITIAL_COURSE_FORM = {
    title: "",
    description: "",
    category: "Web Development",
    level: "Beginner",
    price: "",
    seats: "",
};

export default function DashboardPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    const [items, setItems] = useState([]);
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState("");
    const [actionMessage, setActionMessage] = useState("");

    // Instructor create-course form
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [courseForm, setCourseForm] = useState(INITIAL_COURSE_FORM);
    const [submitting, setSubmitting] = useState(false);

    const loadDashboardData = async () => {
        if (!user) return;
        setFetching(true);
        setError("");

        try {
            if (user.role === "student") {
                const data = await apiRequest("/enrollments/my-enrollments");
                setItems(data.enrollments || []);
            } else if (user.role === "instructor") {
                const data = await apiRequest("/courses/my-courses");
                setItems(data.courses || []);
            } else if (user.role === "admin") {
                const [statsData, usersData] = await Promise.all([
                    apiRequest("/admin/stats"),
                    apiRequest("/admin/users"),
                ]);
                setStats(statsData.stats || null);
                setUsers(usersData.users || []);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => {
        if (loading) return;
        if (!user) {
            router.push("/login?next=/dashboard");
            return;
        }
        loadDashboardData();
    }, [user, loading, router]);

    // Instructor: Create course
    const handleCreateCourse = async (e) => {
        e.preventDefault();
        setError("");
        setActionMessage("");
        setSubmitting(true);

        try {
            await apiRequest("/courses", {
                method: "POST",
                body: JSON.stringify({
                    ...courseForm,
                    price: Number(courseForm.price),
                    seats: Number(courseForm.seats),
                }),
            });
            setCourseForm(INITIAL_COURSE_FORM);
            setShowCreateForm(false);
            setActionMessage("Course created successfully.");
            await loadDashboardData();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    // Instructor: Delete course
    const handleDeleteCourse = async (courseId) => {
        if (!confirm("Delete this course?")) return;
        setError("");
        setActionMessage("");

        try {
            await apiRequest(`/courses/${courseId}`, { method: "DELETE" });
            setItems((prev) => prev.filter((c) => c._id !== courseId));
            setActionMessage("Course deleted.");
        } catch (err) {
            setError(err.message);
        }
    };

    // Admin: Change user role
    const handleRoleChange = async (userId, newRole) => {
        setError("");
        setActionMessage("");

        try {
            const data = await apiRequest(`/admin/users/${userId}/role`, {
                method: "PATCH",
                body: JSON.stringify({ role: newRole }),
            });
            setUsers((prev) =>
                prev.map((u) => (u._id === userId ? { ...u, role: data.user.role } : u))
            );
            setActionMessage(`Updated role to ${data.user.role}.`);
        } catch (err) {
            setError(err.message);
        }
    };

    // Admin: Block / Unblock user
    const handleToggleBlock = async (userId) => {
        setError("");
        setActionMessage("");

        try {
            const data = await apiRequest(`/admin/users/${userId}/block`, {
                method: "PATCH",
            });
            setUsers((prev) =>
                prev.map((u) =>
                    u._id === userId ? { ...u, isBlocked: data.user.isBlocked } : u
                )
            );
            setActionMessage(data.message);
        } catch (err) {
            setError(err.message);
        }
    };

    const handlePayNow = async (enrollmentId) => {
        setError("");
        try {
            const data = await apiRequest("/payments/init", {
                method: "POST",
                body: JSON.stringify({ enrollmentId }),
            });
            window.location.href = data.gatewayUrl;
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading || !user) {
        return <p className="py-16 text-center text-neutral-400">Loading dashboard...</p>;
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white">Welcome, {user.name}</h1>
                    <p className="mt-1 text-sm text-neutral-400">{user.email}</p>
                </div>
                <span className="rounded-full border border-emerald-800 bg-emerald-950 px-3 py-1 text-xs font-medium capitalize text-emerald-400">
                    {user.role}
                </span>
            </div>

            {/* Feedback banners */}
            {error && (
                <div className="rounded-lg border border-red-800 bg-red-950/60 px-4 py-3 text-sm text-red-300">
                    {error}
                </div>
            )}
            {actionMessage && (
                <div className="rounded-lg border border-emerald-800 bg-emerald-950/60 px-4 py-3 text-sm text-emerald-300">
                    {actionMessage}
                </div>
            )}

            {fetching ? (
                <p className="text-sm text-neutral-400">Loading your data...</p>
            ) : user.role === "student" ? (
                /* STUDENT VIEW */
                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-white">My Enrollments</h2>
                        <Link
                            href="/courses"
                            className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-emerald-600"
                        >
                            Browse Courses
                        </Link>
                    </div>
                    {items.length === 0 ? (
                        <p className="rounded-xl border border-neutral-800 bg-neutral-900 p-6 text-sm text-neutral-400">
                            You haven&apos;t enrolled in any courses yet.
                        </p>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {items.map((enrollment) => (
                                <div
                                    key={enrollment._id}
                                    className="rounded-xl border border-neutral-800 bg-neutral-900 p-5"
                                >
                                    <h3 className="font-semibold text-white">
                                        {enrollment.course?.title || "Course"}
                                    </h3>
                                    <p className="mt-1 text-xs text-neutral-400">
                                        {enrollment.course?.category} • {enrollment.course?.level}
                                    </p>
                                    <div className="mt-4 flex items-center justify-between text-xs">
                                        <span className="rounded bg-neutral-800 px-2 py-1 text-emerald-400">
                                            {enrollment.status} ({enrollment.paymentStatus})
                                        </span>
                                        {enrollment.paymentStatus !== "Paid" && (
                                            <button
                                                onClick={() => handlePayNow(enrollment._id)}
                                                className="mt-4 w-full rounded-lg bg-emerald-700 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-600"
                                            >
                                                Pay Now (৳{enrollment.amount})
                                            </button>
                                        )}
                                        <span className="text-neutral-300">৳{enrollment.amount}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            ) : user.role === "instructor" ? (
                /* INSTRUCTOR VIEW */
                <section className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-white">My Courses</h2>
                        <button
                            onClick={() => setShowCreateForm((v) => !v)}
                            className="rounded-lg bg-emerald-700 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-emerald-600"
                        >
                            {showCreateForm ? "Cancel" : "+ New Course"}
                        </button>
                    </div>

                    {showCreateForm && (
                        <form
                            onSubmit={handleCreateCourse}
                            className="grid gap-4 rounded-xl border border-neutral-800 bg-neutral-900 p-6 sm:grid-cols-2"
                        >
                            <div className="sm:col-span-2">
                                <label className="mb-1 block text-xs text-neutral-400">Title</label>
                                <input
                                    type="text"
                                    required
                                    value={courseForm.title}
                                    onChange={(e) =>
                                        setCourseForm((prev) => ({ ...prev, title: e.target.value }))
                                    }
                                    placeholder="e.g. Next.js Fullstack Mastery"
                                    className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-emerald-600 focus:outline-none"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-1 block text-xs text-neutral-400">Description</label>
                                <textarea
                                    required
                                    rows={3}
                                    value={courseForm.description}
                                    onChange={(e) =>
                                        setCourseForm((prev) => ({ ...prev, description: e.target.value }))
                                    }
                                    placeholder="What will students learn?"
                                    className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-emerald-600 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs text-neutral-400">Category</label>
                                <select
                                    value={courseForm.category}
                                    onChange={(e) =>
                                        setCourseForm((prev) => ({ ...prev, category: e.target.value }))
                                    }
                                    className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-emerald-600 focus:outline-none"
                                >
                                    <option value="Web Development">Web Development</option>
                                    <option value="Programming">Programming</option>
                                    <option value="Data Science">Data Science</option>
                                    <option value="UI/UX Design">UI/UX Design</option>
                                    <option value="DevOps">DevOps</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs text-neutral-400">Level</label>
                                <select
                                    value={courseForm.level}
                                    onChange={(e) =>
                                        setCourseForm((prev) => ({ ...prev, level: e.target.value }))
                                    }
                                    className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-emerald-600 focus:outline-none"
                                >
                                    <option value="Beginner">Beginner</option>
                                    <option value="Intermediate">Intermediate</option>
                                    <option value="Advanced">Advanced</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs text-neutral-400">Price (৳)</label>
                                <input
                                    type="number"
                                    min={0}
                                    required
                                    value={courseForm.price}
                                    onChange={(e) =>
                                        setCourseForm((prev) => ({ ...prev, price: e.target.value }))
                                    }
                                    className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-emerald-600 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs text-neutral-400">Total Seats</label>
                                <input
                                    type="number"
                                    min={1}
                                    required
                                    value={courseForm.seats}
                                    onChange={(e) =>
                                        setCourseForm((prev) => ({ ...prev, seats: e.target.value }))
                                    }
                                    className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white focus:border-emerald-600 focus:outline-none"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="rounded-lg bg-emerald-700 px-5 py-2 text-sm font-medium text-white transition hover:bg-emerald-600 disabled:opacity-60"
                                >
                                    {submitting ? "Creating..." : "Create Course"}
                                </button>
                            </div>
                        </form>
                    )}

                    {items.length === 0 ? (
                        <p className="rounded-xl border border-neutral-800 bg-neutral-900 p-6 text-sm text-neutral-400">
                            You haven&apos;t created any courses yet.
                        </p>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {items.map((course) => (
                                <div
                                    key={course._id}
                                    className="flex flex-col justify-between rounded-xl border border-neutral-800 bg-neutral-900 p-5"
                                >
                                    <div>
                                        <h3 className="font-semibold text-white">{course.title}</h3>
                                        <p className="mt-1 text-xs text-neutral-400">
                                            {course.category} • {course.level}
                                        </p>
                                    </div>
                                    <div className="mt-4 space-y-3">
                                        <div className="flex items-center justify-between text-xs text-neutral-300">
                                            <span>
                                                Seats: {course.enrolledCount}/{course.seats}
                                            </span>
                                            <span className="font-medium text-emerald-400">
                                                ৳{course.price}
                                            </span>
                                        </div>
                                        <div className="flex gap-2">
                                            <Link
                                                href={`/courses/${course._id}`}
                                                className="flex-1 rounded-lg border border-neutral-700 py-1.5 text-center text-xs text-neutral-200 hover:border-neutral-500"
                                            >
                                                View
                                            </Link>
                                            <button
                                                onClick={() => handleDeleteCourse(course._id)}
                                                className="rounded-lg border border-red-800/80 px-3 py-1.5 text-xs text-red-400 hover:bg-red-950/60"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            ) : (
                /* ADMIN VIEW */
                <div className="space-y-8">
                    {stats && (
                        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-5">
                                <p className="text-xs text-neutral-400">Total Users</p>
                                <p className="mt-2 text-2xl font-bold text-white">{stats.totalUsers}</p>
                            </div>
                            <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-5">
                                <p className="text-xs text-neutral-400">Total Courses</p>
                                <p className="mt-2 text-2xl font-bold text-white">{stats.totalCourses}</p>
                            </div>
                            <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-5">
                                <p className="text-xs text-neutral-400">Total Enrollments</p>
                                <p className="mt-2 text-2xl font-bold text-white">
                                    {stats.totalEnrollments}
                                </p>
                            </div>
                            <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-5">
                                <p className="text-xs text-neutral-400">Paid Revenue</p>
                                <p className="mt-2 text-2xl font-bold text-emerald-400">
                                    ৳{stats.totalRevenue}
                                </p>
                            </div>
                        </section>
                    )}

                    <section className="space-y-4">
                        <h2 className="text-lg font-semibold text-white">Manage Users</h2>
                        <div className="overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-900">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-neutral-800 bg-neutral-950/60 text-xs uppercase text-neutral-400">
                                    <tr>
                                        <th className="px-4 py-3">Name</th>
                                        <th className="px-4 py-3">Email</th>
                                        <th className="px-4 py-3">Role</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-800">
                                    {users.map((u) => {
                                        const isSelf = u._id === user.id || u._id === user._id;
                                        return (
                                            <tr key={u._id} className="hover:bg-neutral-800/40">
                                                <td className="px-4 py-3 font-medium text-white">{u.name}</td>
                                                <td className="px-4 py-3 text-neutral-400">{u.email}</td>
                                                <td className="px-4 py-3">
                                                    <select
                                                        disabled={isSelf}
                                                        value={u.role}
                                                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                                                        className="rounded border border-neutral-700 bg-neutral-950 px-2 py-1 text-xs text-white disabled:opacity-50"
                                                    >
                                                        <option value="student">student</option>
                                                        <option value="instructor">instructor</option>
                                                        <option value="admin">admin</option>
                                                    </select>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 text-xs ${u.isBlocked
                                                                ? "bg-red-950 text-red-400"
                                                                : "bg-emerald-950 text-emerald-400"
                                                            }`}
                                                    >
                                                        {u.isBlocked ? "Blocked" : "Active"}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <button
                                                        disabled={isSelf}
                                                        onClick={() => handleToggleBlock(u._id)}
                                                        className="rounded border border-neutral-700 px-3 py-1 text-xs text-neutral-200 hover:border-neutral-500 disabled:opacity-40"
                                                    >
                                                        {u.isBlocked ? "Unblock" : "Block"}
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}