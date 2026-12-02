//starts the app on a port
import { createApp } from "./app.js";

const app = createApp();

app.listen(3000, () => {
  console.log("API running on http://localhost:3000");
});
