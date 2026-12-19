import { apiPort } from "./env.js";
import { createApp } from "./server.js";

const app = createApp();

app.listen(apiPort, () => {
  console.log(`api listening on http://localhost:${apiPort}`);
});
