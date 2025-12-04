/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState } from "react";

export default function Home() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);

  async function addSample() {
    await fetch("/api/collections", {
      method: "POST",
      body: JSON.stringify({
        action: "add",
        items: [
          { id: "1", text: "Chroma is an open-source vector database.", metadata: { topic: "intro" } },
          { id: "2", text: "You can store embeddings and do semantic search.", metadata: { topic: "search" } }
        ],
      }),
      headers: { "content-type": "application/json" },
    });
    alert("added sample docs");
  }

  async function doQuery() {
    const resp = await fetch("/api/collections", {
      method: "POST",
      body: JSON.stringify({
        action: "query",
        query,
        topK: 5
      }),
      headers: { "content-type": "application/json" },
    });

    const json = await resp.json();

    // Convert Chroma QueryResult → flat array
    const final = json.documents[0].map((doc: string, index: number) => ({
      doc,
      id: json.ids[0][index],
      score: json.distances[0][index],
      meta: json.metadatas[0][index]
    }));

    setResults(final);
  }



  return (
    <main style={{ padding: 24 }}>
      <h1>Chroma + Next.js demo</h1>
      <button onClick={addSample}>Add sample docs</button>
      <div style={{ marginTop: 12 }}>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…" />
        <button onClick={doQuery}>Search</button>
      </div>

      <ul>
        {results.map((r, i) => (
          <li key={i}>
            <strong>{r.doc}</strong> — score: {r.score.toFixed(4)} — id: {r.id} — meta: {JSON.stringify(r.meta)}
          </li>
        ))}
      </ul>
    </main>
  );
}
