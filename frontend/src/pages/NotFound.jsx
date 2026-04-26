import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleBack = () => {
    if (user.role === "admin") navigate("/admin");
    else if (user.role === "employee") navigate("/employee");
    else navigate("/");
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-900 
                        border border-gray-800 rounded-2xl mb-6">
          <svg className="w-10 h-10 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 className="text-6xl font-bold text-white mb-2">404</h1>
        <p className="text-gray-400 text-lg mb-1">Page not found</p>
        <p className="text-gray-600 text-sm mb-8">
          The page you're looking for doesn't exist or you don't have access.
        </p>
        <button
          onClick={handleBack}
          className="bg-amber-500 hover:bg-amber-400 text-gray-950 font-semibold
                     rounded-lg px-6 py-2.5 text-sm transition"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}