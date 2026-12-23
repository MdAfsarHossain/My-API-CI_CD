import { app } from "./app.js";
// require('dotenv').config()

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => console.log(`Running on ${port}`));
