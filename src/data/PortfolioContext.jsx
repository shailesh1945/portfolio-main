import { createContext, useContext, useEffect, useState } from "react";
import { configured, incompleteConfiguration } from "@/lib/supabase";
import { loadPortfolio } from "./portfolio";
import PropTypes from "prop-types";

const PortfolioContext = createContext(null);
export const usePortfolio = () => useContext(PortfolioContext);

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    if (incompleteConfiguration) {
      setError("Supabase configuration is incomplete.");
      return;
    }
    const refresh = () =>
      loadPortfolio()
        .then((result) => {
          if (active) {
            setData(result);
            setError("");
          }
        })
        .catch((err) => {
          if (active) {
            setData(null);
            setError(err.message);
          }
        });
    refresh();
    const onFocus = () => refresh();
    if (configured) window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
    };
  }, [attempt]);
  const name = data?.profiles?.[0]?.name;
  useEffect(() => {
    if (name) document.title = `${name} | Software Developer Portfolio`;
  }, [name]);
  if (!data)
    return (
      <main className="min-h-screen bg-[#04081A] text-white grid place-items-center p-6">
        <div role="status" className="text-center max-w-lg">
          {error ? (
            <>
              <h1 className="text-xl font-semibold">
                Portfolio temporarily unavailable
              </h1>
              <p className="mt-2 text-gray-400">Please try again shortly.</p>
              <button
                className="mt-4 rounded-lg bg-blue-600 px-5 py-2"
                onClick={() => {
                  setError("");
                  setAttempt((n) => n + 1);
                }}
              >
                Retry
              </button>
            </>
          ) : (
            "Loading portfolio…"
          )}
        </div>
      </main>
    );
  return (
    <PortfolioContext.Provider value={data}>
      {children}
    </PortfolioContext.Provider>
  );
}

PortfolioProvider.propTypes = { children: PropTypes.node.isRequired };
