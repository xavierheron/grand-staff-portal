import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { apiFetch } from "../utils/api";
import { formatDate } from "../utils/formatDate";

const formatTime = (t) => {
  if (!t) return "";
  const [hourStr, minute] = t.split(":");
  let hour = parseInt(hourStr);
  const ampm = hour >= 12 ? "PM" : "AM";
  if (hour > 12) hour -= 12;
  if (hour === 0) hour = 12;
  return `${hour}:${minute} ${ampm}`;
};

export default function Admin() {
  const [schedules, setSchedules] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [empEmail, setEmpEmail] = useState("");
  const [date, setDate] = useState("");
  const [timeStart, setTimeStart] = useState("");
  const [timeEnd, setTimeEnd] = useState("");
  const [success, setSuccess] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({ employee: "", date: "", timeStart: "", timeEnd: "", time: "" });
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || user.role !== "admin") {
      navigate("/");
    } else {
      fetchSchedules();
      fetchEmployees();
    }
  }, []);

  const fetchSchedules = async () => {
    const res = await apiFetch("/schedules");
    const data = await res.json();
    const sorted = data.sort((a, b) => {
      if (a.date !== b.date) return new Date(a.date) - new Date(b.date);
      return a.time.localeCompare(b.time);
    });
    setSchedules(sorted);
  };

  const fetchEmployees = async () => {
    const res = await apiFetch("/users");
    const data = await res.json();
    setEmployees(data.filter((u) => u.role === "employee"));
  };

  const handleAddSchedule = async () => {
    if (!empEmail || !date || !timeStart || !timeEnd) return;

    const time = `${formatTime(timeStart)} – ${formatTime(timeEnd)}`;

    await apiFetch("/add-schedule", {
      method: "POST",
      body: JSON.stringify({ employee: empEmail, date, time }),
    });

    setEmpEmail("");
    setDate("");
    setTimeStart("");
    setTimeEnd("");
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
    fetchSchedules();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this schedule?")) return;
    await apiFetch(`/schedules/${id}`, { method: "DELETE" });
    fetchSchedules();
  };

  const handleEditStart = (s) => {
    setEditingId(s._id);
    setEditData({ employee: s.employee, date: s.date, timeStart: "", timeEnd: "", time: s.time });
  };

  const handleEditSave = async () => {
    const time = editData.timeStart && editData.timeEnd
      ? `${formatTime(editData.timeStart)} – ${formatTime(editData.timeEnd)}`
      : editData.time;

    await apiFetch(`/schedules/${editingId}`, {
      method: "PUT",
      body: JSON.stringify({ employee: editData.employee, date: editData.date, time }),
    });
    setEditingId(null);
    fetchSchedules();
  };

  const uniqueEmployees = [...new Set(schedules.map((s) => s.employee))];

  return (
    <Layout>
      <div className="space-y-6">

        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Manage schedules and staff assignments</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Total Schedules</p>
            <p className="text-3xl font-bold text-white mt-1">{schedules.length}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Employees Scheduled</p>
            <p className="text-3xl font-bold text-white mt-1">{uniqueEmployees.length}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Upcoming (Today+)</p>
            <p className="text-3xl font-bold text-white mt-1">
              {schedules.filter((s) => new Date(s.date) >= new Date(new Date().toDateString())).length}
            </p>
          </div>
        </div>

        {/* Add schedule form */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4">Add New Schedule</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Employee</label>
              <select
                value={empEmail}
                onChange={(e) => setEmpEmail(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg 
                           px-4 py-2.5 text-sm focus:outline-none focus:ring-2 
                           focus:ring-amber-500 focus:border-transparent"
              >
                <option value="" disabled>Select an employee</option>
                {employees.map((emp) => (
                  <option key={emp._id} value={emp.email}>
                    {emp.name} ({emp.email})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg 
                           px-4 py-2.5 text-sm focus:outline-none focus:ring-2 
                           focus:ring-amber-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Shift Time</label>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={timeStart}
                  onChange={(e) => setTimeStart(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg 
                             px-4 py-2.5 text-sm focus:outline-none focus:ring-2 
                             focus:ring-amber-500 focus:border-transparent"
                />
                <span className="text-gray-500 text-sm shrink-0">to</span>
                <input
                  type="time"
                  value={timeEnd}
                  onChange={(e) => setTimeEnd(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg 
                             px-4 py-2.5 text-sm focus:outline-none focus:ring-2 
                             focus:ring-amber-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {success && (
            <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20
                            text-green-400 text-sm rounded-lg px-4 py-3 mb-4">
              <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 
                  0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 
                  001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Schedule added successfully
            </div>
          )}

          <button
            onClick={handleAddSchedule}
            className="bg-amber-500 hover:bg-amber-400 text-gray-950 font-semibold
                       rounded-lg px-5 py-2.5 text-sm transition"
          >
            Add Schedule
          </button>
        </div>

        {/* Schedules table */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-800">
            <h2 className="text-white font-semibold">All Schedules</h2>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 text-left">
                <th className="px-6 py-3 font-medium">Employee</th>
                <th className="px-6 py-3 font-medium">Date</th>
                <th className="px-6 py-3 font-medium">Shift</th>
                <th className="px-6 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {schedules.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    No schedules yet — add one above
                  </td>
                </tr>
              ) : (
                schedules.map((s) => (
                  <tr key={s._id} className="border-b border-gray-800 last:border-0 hover:bg-gray-800/50 transition-colors">
                    {editingId === s._id ? (
                      <>
                        <td className="px-4 py-3">
                          <input
                            value={editData.employee}
                            onChange={(e) => setEditData({ ...editData, employee: e.target.value })}
                            className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg 
                                       px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="date"
                            value={editData.date}
                            onChange={(e) => setEditData({ ...editData, date: e.target.value })}
                            className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg 
                                       px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <input
                              type="time"
                              value={editData.timeStart}
                              onChange={(e) => setEditData({ ...editData, timeStart: e.target.value })}
                              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg 
                                         px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                            <span className="text-gray-500 text-sm shrink-0">to</span>
                            <input
                              type="time"
                              value={editData.timeEnd}
                              onChange={(e) => setEditData({ ...editData, timeEnd: e.target.value })}
                              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg 
                                         px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={handleEditSave}
                              className="bg-amber-500 hover:bg-amber-400 text-gray-950 font-semibold
                                         rounded-lg px-3 py-1.5 text-xs transition"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="bg-gray-700 hover:bg-gray-600 text-white font-semibold
                                         rounded-lg px-3 py-1.5 text-xs transition"
                            >
                              Cancel
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-6 py-4 text-white">{s.employee}</td>
                        <td className="px-6 py-4 text-gray-300">{formatDate(s.date)}</td>
                        <td className="px-6 py-4">
                          <span className="bg-amber-500/10 text-amber-400 text-xs font-medium px-2.5 py-1 rounded-full">
                            {s.time}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEditStart(s)}
                              className="text-gray-400 hover:text-amber-400 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDelete(s._id)}
                              className="text-gray-400 hover:text-red-400 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </Layout>
  );
}