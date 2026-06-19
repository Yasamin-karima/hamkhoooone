import { useState } from "react";
import { Bot, Clock } from "lucide-react";

import { Button } from "@/components/ui/button";

type RequestState = "idle" | "loading" | "success" | "error";

type ApiResult = {
  status?: string;
  message?: string;
  server_time?: string;
  ai?: {
    status?: string;
    message?: string;
  };
  detail?: string;
};

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

async function requestApi(path: string): Promise<ApiResult> {
  const response = await fetch(`${apiBaseUrl}${path}`);
  const data = (await response.json()) as ApiResult;

  if (!response.ok) {
    throw new Error(data.detail || data.message || "Request failed");
  }

  return data;
}

export default function App() {
  const [timeState, setTimeState] = useState<RequestState>("idle");
  const [aiState, setAiState] = useState<RequestState>("idle");
  const [timeResult, setTimeResult] = useState<ApiResult | null>(null);
  const [aiResult, setAiResult] = useState<ApiResult | null>(null);

  async function loadServerTime() {
    setTimeState("loading");
    setTimeResult(null);

    try {
      const data = await requestApi("/api/server-time/");
      setTimeResult(data);
      setTimeState("success");
    } catch (error) {
      setTimeResult({ message: error instanceof Error ? error.message : "Request failed" });
      setTimeState("error");
    }
  }

  async function loadAiHealth() {
    setAiState("loading");
    setAiResult(null);

    try {
      const data = await requestApi("/api/ai-health/");
      setAiResult(data);
      setAiState("success");
    } catch (error) {
      setAiResult({ message: error instanceof Error ? error.message : "Request failed" });
      setAiState("error");
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">Project template</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">
            Backend, frontend, and AI service are wired together.
          </h1>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border bg-card p-4 text-card-foreground shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold">Server time</h2>
                <p className="mt-1 text-sm text-muted-foreground">Call the Django API and show the returned time.</p>
              </div>
              <Button onClick={loadServerTime} disabled={timeState === "loading"} className="w-full sm:w-auto">
                <Clock className="h-4 w-4" />
                {timeState === "loading" ? "Loading" : "Get time"}
              </Button>
            </div>

            {timeResult && (
              <div className="mt-4 rounded-md bg-muted p-3 text-sm">
                <p className="font-medium">{timeResult.message}</p>
                {timeResult.server_time && <p className="mt-1 break-words">{timeResult.server_time}</p>}
              </div>
            )}
          </div>

          <div className="rounded-lg border bg-card p-4 text-card-foreground shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold">AI health</h2>
                <p className="mt-1 text-sm text-muted-foreground">Ask Django to call the FastAPI service.</p>
              </div>
              <Button onClick={loadAiHealth} disabled={aiState === "loading"} className="w-full sm:w-auto">
                <Bot className="h-4 w-4" />
                {aiState === "loading" ? "Loading" : "Check AI"}
              </Button>
            </div>

            {aiResult && (
              <div className="mt-4 rounded-md bg-muted p-3 text-sm">
                <p className="font-medium">{aiResult.message}</p>
                {aiResult.ai?.message && <p className="mt-1 break-words">AI: {aiResult.ai.message}</p>}
                {aiState === "error" && aiResult.message && <p className="mt-1 break-words">{aiResult.message}</p>}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
