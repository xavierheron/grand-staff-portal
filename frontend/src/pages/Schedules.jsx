import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { apiFetch } from "../utils/api";
import { formatDate } from "../utils/formatDate";

export default function Schedules() {
  const [schedules, setSchedules] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [filterEmail, setFilterEmail] = useState("all");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || user.role !== "admin") {
      navigate("/");
    } else {
      fetchData();
    }
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [schedRes, empRes] = await Promise.all([
      apiFetch("/schedules"),
      apiFetch("/users"),
    ]);
    const schedData = await schedRes.json();
    const empData = await empRes.json();

    const sorted = schedData.sort((a, b) => {
      if (a.date !== b.date) return new Date(a.date) - new Date(b.date);
      return a.time.localeCompare(b.time);
    });

    setSchedules(sorted);
    setEmployees(empData.filter((u) => u.role === "employee"));
    setLoading(false);
  };

  const filtered = filterEmail === "all"
    ? schedules
    : schedules.filter((s) => s.employee === filterEmail);

  const upcoming = filtered.filter(
    (s) => new Date(s.date) >= new Date(new Date().toDateString())
  );
  const past = filtered.filter(
    (s) => new Date(s.date) < new Date(new Date().toDateString())
  );

  const renderTable = (rows, dimmed = false) => (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-gray-800 text-gray-400 text-left">
          <th className="px-6 py-3 font-medium">Employee</th>
          <th className="px-6 py-3 font-medium">Date</th>
          <th className="px-6 py-3 font-medium">Shift</th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr>
            <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
              No schedules found
            </td>
          </tr>
        ) : (
          rows.map((s) => (
            <tr key={s._id} className="border-b border-gray-800 last:border-0 hover:bg-gray-800/50 transition-colors">
              <td className={`px-6 py-4 ${dimmed ? "text-gray-500" : "text-white"}`}>
                {employees.find((e) => e.email === s.employee)?.name || s.employee}
              </td>
              <td className={`px-6 py-4 ${dimmed ? "text-gray-500" : "text-gray-300"}`}>
                {formatDate(s.date)}
              </td>
              <td className="px-6 py-4">
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full
                  ${dimmed
                    ? "bg-gray-700/50 text-gray-500"
                    : "bg-amber-500/10 text-amber-400"
                  }`}>
                  {s.time}
                </span>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );

  return (
    <Layout>
      <div className="space-y-6">

        {/* Page heading */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Schedules</h1>
            <p className="text-gray-400 text-sm mt-1">View all shifts by employee</p>
          </div>

          {/* Filter by employee */}
          <select
            value={filterEmail}
            onChange={(e) => setFilterEmail(e.target.value)}
            className="bg-gray-800 border border-gray-700 text-white rounded-lg 
                       px-4 py-2 text-sm focus:outline-none focus:ring-2 
                       focus:ring-amber-500 focus:border-transparent"
          >
            <option value="all">All Employees</option>
            {employees.map((emp) => (
              <option key={emp._id} value={emp.email}>
                {emp.name}
              </option>
            ))}
          </select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Showing</p>
            <p className="text-3xl font-bold text-white mt-1">{filtered.length}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Upcoming</p>
            <p className="text-3xl font-bold text-white mt-1">{upcoming.length}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Past</p>
            <p className="text-3xl font-bold text-white mt-1">{past.length}</p>
          </div>
        </div>

        {/* Upcoming */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-800">
            <h2 className="text-white font-semibold">Upcoming Shifts</h2>
          </div>
          {loading ? (
            <p className="px-6 py-8 text-center text-gray-500">Loading...</p>
          ) : (
            renderTable(upcoming)
          )}
        </div>

        {/* Past */}
        {past.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800">
              <h2 className="text-white font-semibold">Past Shifts</h2>
            </div>
            {renderTable(past, true)}
          </div>
        )}

      </div>
    </Layout>
  );
}