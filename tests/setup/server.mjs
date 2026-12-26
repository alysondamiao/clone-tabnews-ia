import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import net from "node:net";
import path from "node:path";
import { parseEnv } from "node:util";

const require = createRequire(import.meta.url);
const HOST = "127.0.0.1";
const SERVER_START_TIMEOUT_MS = 30000;
const SERVER_STOP_TIMEOUT_MS = 5000;
const POLL_INTERVAL_MS = 150;

function getAvailablePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, HOST, () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 3000;
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(port);
      });
    });
  });
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function killServerProcess(serverProcess, signal) {
  if (!serverProcess.pid) {
    return;
  }

  try {
    if (process.platform !== "win32") {
      process.kill(-serverProcess.pid, signal);
    } else {
      serverProcess.kill(signal);
    }
  } catch (error) {
    if (error?.code !== "ESRCH") {
      throw error;
    }
  }
}

async function stopServer(serverProcess) {
  if (serverProcess.exitCode !== null || serverProcess.signalCode !== null) {
    return;
  }

  const exitPromise = new Promise((resolve) => {
    serverProcess.once("exit", resolve);
  });

  killServerProcess(serverProcess, "SIGTERM");

  const forceKillTimer = setTimeout(() => {
    killServerProcess(serverProcess, "SIGKILL");
  }, SERVER_STOP_TIMEOUT_MS);
  forceKillTimer.unref();

  try {
    await exitPromise;
  } finally {
    clearTimeout(forceKillTimer);
  }
}

async function waitForServerReady(baseUrl, serverProcess, getLogs) {
  const deadline = Date.now() + SERVER_START_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (serverProcess.exitCode !== null || serverProcess.signalCode !== null) {
      throw new Error(
        `O servidor Next.js encerrou antes de ficar pronto (código: ${serverProcess.exitCode}, sinal: ${serverProcess.signalCode}).\n${getLogs()}`,
      );
    }

    try {
      const response = await fetch(`${baseUrl}/__vitest_healthcheck__`, {
        signal: AbortSignal.timeout(2000),
      });
      await response.body?.cancel().catch(() => {});
      return;
    } catch {
      await delay(POLL_INTERVAL_MS);
    }
  }

  throw new Error(
    `Tempo esgotado ao aguardar o servidor Next.js em ${baseUrl}.\n${getLogs()}`,
  );
}

function loadDevelopmentEnv() {
  const envPath = path.resolve(process.cwd(), ".env.development");
  if (!existsSync(envPath)) {
    return {};
  }

  return parseEnv(readFileSync(envPath, "utf8"));
}

export default async function setup(project) {
  const port = await getAvailablePort();
  const baseUrl = `http://${HOST}:${port}`;
  const nextBin = require.resolve("next/dist/bin/next");

  const output = [];
  const serverProcess = spawn(
    process.execPath,
    [nextBin, "start", "-H", HOST, "-p", String(port)],
    {
      cwd: process.cwd(),
      detached: process.platform !== "win32",
      env: {
        ...loadDevelopmentEnv(),
        ...process.env,
        NODE_ENV: "production",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  serverProcess.stdout?.on("data", (chunk) => {
    output.push(chunk.toString());
  });
  serverProcess.stderr?.on("data", (chunk) => {
    output.push(chunk.toString());
  });

  try {
    await waitForServerReady(baseUrl, serverProcess, () => output.join(""));
  } catch (error) {
    await stopServer(serverProcess);
    throw error;
  }

  project.provide("baseUrl", baseUrl);

  return async () => {
    await stopServer(serverProcess);
  };
}
