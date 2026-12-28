import { readFile } from "node:fs/promises";
import pg from "pg";

const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
if (!url) {
  console.warn("Sem DATABASE_URL: as tabelas não foram criadas. Conecte um banco e publique de novo.");
} else {
  const cliente = new pg.Client({ connectionString: url });
  await cliente.connect();
  try {
    await cliente.query(await readFile(new URL("./schema.sql", import.meta.url), "utf8"));
    console.log("Tabelas prontas.");
  } finally {
    await cliente.end();
  }
}
