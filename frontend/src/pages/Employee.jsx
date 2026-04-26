import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { apiFetch } from "../utils/api";
import { formatDate } from "../utils/formatDate";

export default function Employee() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [swapModal, setSwapModal] = useState(null);
  const [allSchedules, setAllSchedules] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [targetScheduleId, setTargetScheduleId] = useState("");
  const [swapSuccess, setSwapSuccess] = useState(false);
  const [swapError, setSwapError] = useState("");
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const freshUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (!freshUser.role || freshUser.role !== "employee") {
      navigate("/");
    } else {
      fetchSchedules();
    }
  }, []);

  const fetchSchedules = async () => {
    const freshUser = JSON.parse(localStorage.getItem("user") || "{}");
    setLoading(true);
    const [schedRes, empRes] = await Promise.all([
      apiFetch("/schedules"),
      apiFetch("/employees"),
    ]);
    const schedData = await schedRes.json();
    const empData = await empRes.json();

    setAllSchedules(schedData);
    setAllEmployees(empData.filter((e) => e.email !== freshUser.email));
    

    const filtered = schedData
      .filter((s) => s.employee === freshUser.email)
      .sort((a, b) => {
        if (a.date !== b.date) return new Date(a.date) - new Date(b.date);
        return a.time.localeCompare(b.time);
      });
    setSchedules(filtered);
    setLoading(false);
  };

  const handleSwapRequest = async () => {
    setSwapError("");
    if (!targetScheduleId) {
      setSwapError("Please select a shift to swap with");
      return;
    }

    const res = await apiFetch("/swap-requests", {
      method: "POST",
      body: JSON.stringify({
        targetEmail: allSchedules.find((s) => s._id === targetScheduleId)?.employee,
        requesterScheduleId: swapModal._id,
        targetScheduleId,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      setSwapError(data.message || "Failed to submit request");
      return;
    }

    setSwapModal(null);
    setTargetScheduleId("");
    setSwapSuccess(true);
    setTimeout(() => setSwapSuccess(false), 3000);
  };

  const upcoming = schedules.filter(
    (s) => new Date(s.date) >= new Date(new Date().toDateString())
  );

  const past = schedules.filter(
    (s) => new Date(s.date) < new Date(new Date().toDateString())
  );

  return (
    <Layout>
      <div className="space-y-6">

        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-bold text-white">My Schedule</h1>
          <p className="text-gray-400 text-sm mt-1">
            Viewing shifts for <span className="text-amber-400">{user.email}</span>
          </p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Upcoming Shifts</p>
            <p className="text-3xl font-bold text-white mt-1">{upcoming.length}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Past Shifts</p>
            <p className="text-3xl font-bold text-white mt-1">{past.length}</p>
          </div>
        </div>

        {/* Swap success toast */}
        {swapSuccess && (
          <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20
                          text-green-400 text-sm rounded-lg px-4 py-3">
            <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 
                0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 
                001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Swap request submitted successfully
          </div>
        )}

        {/* Upcoming shifts */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-800">
            <h2 className="text-white font-semibold">Upcoming Shifts</h2>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 text-left">
                <th className="px-6 py-3 font-medium">Date</th>
                <th className="px-6 py-3 font-medium">Shift</th>
                <th className="px-6 py-3 font-medium">Swap</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : upcoming.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                    No upcoming shifts
                  </td>
                </tr>
              ) : (
                upcoming.map((s, i) => (
                  <tr key={i} className="border-b border-gray-800 last:border-0 hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4 text-white">{formatDate(s.date)}</td>
                    <td className="px-6 py-4">
                      <span className="bg-amber-500/10 text-amber-400 text-xs font-medium px-2.5 py-1 rounded-full">
                        {s.time}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => { setSwapModal(s); setSwapError(""); setTargetScheduleId(""); }}
                        className="text-xs text-gray-400 hover:text-amber-400 border border-gray-700
                                   hover:border-amber-500/50 rounded-lg px-3 py-1.5 transition-colors"
                      >
                        Request Swap
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Past shifts */}
        {past.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800">
              <h2 className="text-white font-semibold">Past Shifts</h2>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 text-left">
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Shift</th>
                </tr>
              </thead>
              <tbody>
                {past.map((s, i) => (
                  <tr key={i} className="border-b border-gray-800 last:border-0 hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4 text-gray-500">{formatDate(s.date)}</td>
                    <td className="px-6 py-4">
                      <span className="bg-gray-700/50 text-gray-400 text-xs font-medium px-2.5 py-1 rounded-full">
                        {s.time}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* Swap modal */}
      {swapModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-white font-semibold text-lg mb-1">Request Shift Swap</h2>
            <p className="text-gray-400 text-sm mb-5">
              Your shift: <span className="text-amber-400">{formatDate(swapModal.date)} — {swapModal.time}</span>
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5">
                  Select a shift to swap with
                </label>
                <select
                  value={targetScheduleId}
                  onChange={(e) => setTargetScheduleId(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg 
                             px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="" disabled>Choose a shift...</option>
                  {allSchedules
                    .filter((s) => s.employee !== user.email && s._id !== swapModal._id)
                    .map((s) => {
                      const emp = allEmployees.find((e) => e.email === s.employee);
                      return (
                        <option key={s._id} value={s._id}>
                          {emp?.name || s.employee} — {formatDate(s.date)} {s.time}
                        </option>
                      );
                    })}
                </select>
              </div>

              {swapError && (
                <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20
                                text-red-400 text-sm rounded-lg px-4 py-3">
                  <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 
                      1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {swapError}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleSwapRequest}
                  className="flex-1 bg-amber-500 hover:bg-amber-400 text-gray-950 font-semibold
                             rounded-lg px-4 py-2.5 text-sm transition"
                >
                  Submit Request
                </button>
                <button
                  onClick={() => setSwapModal(null)}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-semibold
                             rounded-lg px-4 py-2.5 text-sm transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </Layout>
  );
}