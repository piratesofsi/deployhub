
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { FaGithub } from "react-icons/fa";
import {
  FiArrowUpRight,
  FiLoader,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";

const API_URL = import.meta.env.VITE_UPLOAD_API_URL;

type DeploymentStatus = "" | "queued" | "building" | "deployed" | "failed";

function Home() {
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [deploymentId, setDeploymentId] = useState("");
  const [deploymentStatus, setDeploymentStatus] =
    useState<DeploymentStatus>("");

  async function handleDeploy(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setDeploymentId("");
    setDeploymentStatus("");

    if (!repoUrl.trim()) {
      setError("Please enter a GitHub repository URL.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/deploy`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          repoUrl: repoUrl.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Deployment request failed.");
      }

      setDeploymentId(data.id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  // Poll deployment status
  useEffect(() => {
    if (!deploymentId) return;

    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout>;

    const checkStatus = async () => {
      try {
        const response = await fetch(
          `${API_URL}/status?id=${deploymentId}`
        );

        if (!response.ok) {
          throw new Error("Unable to fetch deployment status.");
        }

        const data = await response.json();

        if (cancelled) return;

        setDeploymentStatus(data.response);

        if (
          data.response !== "deployed" &&
          data.response !== "failed"
        ) {
          timeoutId = setTimeout(checkStatus, 2000);
        }
      } catch (error) {
        console.error("Status check failed:", error);

        if (!cancelled) {
          timeoutId = setTimeout(checkStatus, 2000);
        }
      }
    };

    checkStatus();

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [deploymentId]);

  return (
    <div className="min-h-screen overflow-hidden bg-[#090910] text-white">
      <Navbar />

      <main>
        <section className="relative flex min-h-screen flex-col items-center px-6 pt-36 pb-20">

          {/* Background glow */}
          <div className="pointer-events-none absolute left-1/2 top-40 -z-0 h-[450px] w-[450px] -translate-x-1/2 rounded-full bg-violet-700/20 blur-[150px]" />

          <div className="relative z-10 flex w-full max-w-5xl flex-col items-center text-center">

            {/* Announcement */}
            <div className="mb-9 flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
              <span className="h-2 w-2 rounded-full bg-violet-400" />
              Git-based deployments, simplified
              <FiArrowUpRight />
            </div>

            {/* Heading */}
            <h1 className="text-5xl font-bold leading-[1.1] tracking-tight sm:text-6xl md:text-8xl">
              Your code.
              <br />
              <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-blue-400 bg-clip-text font-serif italic font-normal text-transparent">
                Live on the web.
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-relaxed text-gray-400 md:text-lg">
              Connect your GitHub repository and let DeployHub handle the build,
              infrastructure and deployment. From source code to a live website.
            </p>

            {/* Deployment form */}
            <form
              onSubmit={handleDeploy}
              className="mt-12 w-full max-w-2xl rounded-2xl border border-white/10 bg-white/[0.04] p-3 shadow-2xl shadow-violet-950/20 backdrop-blur-xl"
            >
              <div className="flex items-center gap-3 px-3 pb-3">
                <FaGithub className="text-xl text-gray-400" />

                <input
                  type="url"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/username/repository"
                  className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-4 font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <FiLoader className="animate-spin" />
                    Queueing deployment...
                  </>
                ) : (
                  <>
                    Deploy repository
                    <FiArrowUpRight size={19} />
                  </>
                )}
              </button>
            </form>

            {/* Error message */}
            {error && (
              <p className="mt-4 text-sm text-red-400">
                {error}
              </p>
            )}

            {/* Deployment status card */}
            {deploymentId && (
              <div className="mt-6 w-full max-w-2xl rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-left shadow-xl backdrop-blur-xl">

                {/* Deployment ID */}
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-gray-400">
                    Deployment ID
                  </p>

                  <span className="font-mono text-sm text-gray-300">
                    {deploymentId}
                  </span>
                </div>

                {/* Queued */}
                {deploymentStatus === "queued" && (
                  <div className="mt-5 flex items-center gap-3">
                    <FiLoader
                      className="animate-spin text-yellow-400"
                      size={20}
                    />

                    <div>
                      <p className="font-medium text-yellow-400">
                        Waiting in queue
                      </p>

                      <p className="text-sm text-gray-500">
                        Your deployment will start shortly.
                      </p>
                    </div>
                  </div>
                )}

                {/* Building */}
                {deploymentStatus === "building" && (
                  <div className="mt-5">
                    <div className="flex items-center gap-3">
                      <FiLoader
                        className="animate-spin text-violet-400"
                        size={22}
                      />

                      <div>
                        <p className="font-semibold text-violet-400">
                          Building your project
                        </p>

                        <p className="text-sm text-gray-500">
                          Installing dependencies and preparing your website...
                        </p>
                      </div>
                    </div>

                    {/* Indeterminate loading bar */}
                    <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-1/3 animate-pulse rounded-full bg-gradient-to-r from-violet-500 to-blue-500" />
                    </div>
                  </div>
                )}

                {/* Deployed */}
                {deploymentStatus === "deployed" && (
                  <div className="mt-5">
                    <div className="flex justify-center items-center gap-2">
                      <FiCheckCircle
                        className="text-green-400"
                        size={22}
                      />

                      <p className="font-semibold  text-green-400">
                        Deployment successful!
                      </p>
                    </div>

                    <a
                      href={`http://localhost:4000/${deploymentId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 w-full  inline-flex justify-center items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
                    >
                      Visit your website
                      <FiArrowUpRight />
                    </a>
                  </div>
                )}

                {/* Failed */}
                {deploymentStatus === "failed" && (
                  <div className="mt-5 flex items-start gap-3">
                    <FiAlertCircle
                      className="mt-0.5 text-red-400"
                      size={22}
                    />

                    <div>
                      <p className="font-semibold text-red-400">
                        Deployment failed
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        Something went wrong while building your project.
                        Check your build logs.
                      </p>
                    </div>
                  </div>
                )}

              </div>
            )}

            <p className="mt-5 text-xs text-gray-500">
              Docker-powered builds · Redis job queue · Cloudflare R2
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Home;
