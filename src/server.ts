import { app } from "./app.js";
// require('dotenv').config()

const port = Number(process.env.PORT) || 5555;

// app.get("/", (_req, res) => {
//   res.status(200).json({
//     success: true,
//     status: 200,
//     message: "Welcome to My API. The service is up and running.",
//     timestamp: new Date().toISOString(),
//   });
// });

app.listen(port, () => console.log(`Running on ${port}`));
