/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { CloudClient } from "chromadb";

import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const embeddingModel = genAI.getGenerativeModel({ model: "models/text-embedding-004" });


// Chroma client (embedded mode)
const chroma = new CloudClient({
  apiKey: process.env.CHROMA_API_KEY!,
  tenant: process.env.CHROMA_TENANT!,
  database: process.env.CHROMA_DATABASE!
});

async function embedTexts(texts: string[]) {
  const embeddings: number[][] = [];

  for (const text of texts) {
    const result = await embeddingModel.embedContent(text);
    const vector = result.embedding.values;  // Float32Array → number[]
    embeddings.push(vector);
  }

  return embeddings;
}


export async function POST(req: Request) {
  try {
    const { action, items, query, topK = 5 } = await req.json();
    const col = await chroma.getOrCreateCollection({ name: "articles" });

    if (action === "add") {
      const texts = items.map((i: any) => i.text);
      const embeddings = await embedTexts(texts);

      await col.add({
        ids: items.map((i: any) => i.id),
        documents: texts,
        embeddings,
        metadatas: items.map((i: any) => i.metadata ?? {}),
      });

      return NextResponse.json({ ok: true });
    }

    if (action === "query") {
      const [qEmb] = await embedTexts([query]);

      const results = await col.query({
        queryEmbeddings: [qEmb],
        nResults: topK,
        include: ["documents", "metadatas", "distances"]
      });

      console.log("Query results:", results);

      return NextResponse.json(results);
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } 
  catch (err: any) {
    console.error("API ERROR:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

