import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { apiFetch } from "../utils/api";
import { formatDate } from "../utils/formatDate";

export default function SwapRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || user.role !== "admin") navigate("/");
    else fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    const res = await apiFetch("/swap-requests");
    const data = await res.json();
    setRequests(data);
    setLoading(false);
  };

  const handleDecision = async (id, status) => {
    await apiFetch(`/swap-requests/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
    fetchRequests();
  };

  const filtered = requests.filter((r) => r.status === filter);

  const statusBadge = (status) => {
    if (status === "pending") return "bg-amber-500/10 text-amber-400";
    if (status === "approved") return "bg-green-500/10 text-green-400";
    return "bg-red-500/10 text-red-400";
  };

  return (
    <Layout>
      <div className="space-y-6">

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Shift Swap Requests</h1>
            <p className="text-gray-400 text-sm mt-1">Review and manage employee swap requests</p>
          </div>

          {/* Filter tabs */}
          <div className="flex gap-1 bg-gray-900 border border-gray-800 rounded-lg p-1">
            {["pending", "approved", "rejected"].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition
                  ${filter === tab
                    ? "bg-amber-500 text-gray-950"
                    : "text-gray-400 hover:text-white"
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Requests */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between">
            <h2 className="text-white font-semibold capitalize">{filter} Requests</h2>
            <span className="text-gray-500 text-sm">{filtered.length} total</span>
          </div>

          {loading ? (
            <p className="px-6 py-8 text-center text-gray-500">Loading...</p>
          ) : filtered.length === 0 ? (
            <p className="px-6 py-8 text-center text-gray-500">No {filter} requests</p>
          ) : (
            <div className="divide-y divide-gray-800">
              {filtered.map((r) => (
                <div key={r._id} className="px-6 py-5 hover:bg-gray-800/50 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-3 flex-1">

                      {/* Requester shift */}
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center
                                        justify-center text-xs font-bold uppercase shrink-0">
                          {r.requesterName?.[0] || "?"}
                        </div>
                        <div>
                          <p className="text-white text-sm font-medium">{r.requesterName}</p>
                          <p className="text-gray-400 text-xs">
                            {formatDate(r.requesterShiftDate)} — {r.requesterShiftTime}
                          </p>
                        </div>
                      </div>

                      {/* Arrow */}
                      <div className="flex items-center gap-2 pl-10">
                        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                        </svg>
                        <span className="text-gray-600 text-xs">swap with</span>
                      </div>

                      {/* Target shift */}
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center
                                        justify-center text-xs font-bold uppercase shrink-0">
                          {r.targetName?.[0] || "?"}
                        </div>
                        <div>
                          <p className="text-white text-sm font-medium">{r.targetName}</p>
                          <p className="text-gray-400 text-xs">
                            {formatDate(r.targetShiftDate)} — {r.targetShiftTime}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col items-end gap-3">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${statusBadge(r.status)}`}>
                        {r.status}
                      </span>
                      {r.status === "pending" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDecision(r._id, "approved")}
                            className="bg-green-500/10 hover:bg-green-500/20 text-green-400 
                                       border border-green-500/20 rounded-lg px-3 py-1.5 text-xs 
                                       font-medium transition"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleDecision(r._id, "rejected")}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 
                                       border border-red-500/20 rounded-lg px-3 py-1.5 text-xs 
                                       font-medium transition"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}