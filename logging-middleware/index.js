// logging-middleware/index.js
// Reusable logging middleware — framework-agnostic, usable in any JS app.

const LEVELS = ["info", "warn", "error", "debug"];

function timestamp() {
  return new Date().toISOString();
}

function formatMessage(level, source, message, meta) {
  return {
    timestamp: timestamp(),
    level,
    source,       // e.g. "api", "ui", "http"
    message,
    meta: meta || {},
  };
}

function output(entry) {
  const line = `[${entry.level.toUpperCase()}] ${entry.timestamp} (${entry.source}) ${entry.message}`;
  if (entry.level === "error") {
    console.error(line, entry.meta);
  } else if (entry.level === "warn") {
    console.warn(line, entry.meta);
  } else {
    console.log(line, entry.meta);
  }
}

export function log(level, source, message, meta) {
  if (!LEVELS.includes(level)) level = "info";
  const entry = formatMessage(level, source, message, meta);
  output(entry);
  return entry;
}

export const logger = {
  info: (source, message, meta) => log("info", source, message, meta),
  warn: (source, message, meta) => log("warn", source, message, meta),
  error: (source, message, meta) => log("error", source, message, meta),
  debug: (source, message, meta) => log("debug", source, message, meta),
};

// Axios interceptor factory — attaches request/response/error logging
// to any axios instance passed in.
export function attachHttpLogging(axiosInstance) {
  axiosInstance.interceptors.request.use(
    (config) => {
      config.metadata = { startTime: performance.now() };
      logger.info("http", `→ ${config.method?.toUpperCase()} ${config.url}`, {
        params: config.params,
      });
      return config;
    },
    (error) => {
      logger.error("http", "Request setup failed", { error: error.message });
      return Promise.reject(error);
    }
  );

  axiosInstance.interceptors.response.use(
    (response) => {
      const duration = performance.now() - response.config.metadata.startTime;
      logger.info(
        "http",
        `← ${response.status} ${response.config.url} (${duration.toFixed(0)}ms)`
      );
      return response;
    },
    (error) => {
      const cfg = error.config || {};
      const duration = cfg.metadata
        ? performance.now() - cfg.metadata.startTime
        : "n/a";
      logger.error("http", `✗ ${cfg.url} failed (${duration}ms)`, {
        status: error.response?.status,
        message: error.message,
      });
      return Promise.reject(error);
    }
  );

  return axiosInstance;
}