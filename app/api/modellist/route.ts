export async function GET() {
  const apiKey = process.env.GEMINI_API_KEY;
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey!)}`;

  const resp = await fetch(url);
  if (!resp.ok) {
    const err = await resp.text();
    return new Response(
      JSON.stringify({ error: err, status: resp.status }),
      { status: resp.status, headers: { "Content-Type": "application/json" } }
    );
  }

  const data = await resp.json();
  return new Response(JSON.stringify(data), {
    headers: { "Content-Type": "application/json" },
  });
}
