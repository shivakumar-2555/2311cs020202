## Logging Middleware

A small reusable logging module used across the frontend application.

### Usage

```js
import { logger, attachHttpLogging } from "../logging-middleware";

// Attach to an axios instance to auto-log all requests/responses/errors
attachHttpLogging(httpClient);

// Or log manually anywhere in the app
logger.info("ui", "User viewed notification", { id: 123 });
logger.error("api", "Failed to fetch notifications", { status: 500 });
```

### Levels
`info`, `warn`, `error`, `debug`

### Design
- Framework-agnostic — works in any JS/React file.
- `attachHttpLogging` wires request/response/error logging into any axios instance automatically (used in `notification-app-fe/src/api/notifications.js`).
- All entries include an ISO timestamp, log level, source tag, and message.