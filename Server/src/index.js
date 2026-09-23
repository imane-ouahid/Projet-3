import { creerApp } from "./app.js";

const port = Number(process.env.PORT) || 3001;
const app = creerApp();

app.listen(port, () => {
  console.log(`RichCook API prête sur http://localhost:${port}`);
});
