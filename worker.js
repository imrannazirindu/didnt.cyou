// didnt.cyou Worker: serves the static site and handles the contact form.

// Free-plan sending only delivers to verified addresses. i@didnt.cyou forwards
// to this inbox, so submissions reach the same place.
const CONTACT_TO = "duimran93@gmail.com";
const CONTACT_FROM = "noreply@didnt.cyou";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);

      let data;
      try {
        data = await request.json();
      } catch {
        return json({ error: "Invalid request." }, 400);
      }

      const name = String(data.name ?? "").trim().slice(0, 100);
      const email = String(data.email ?? "").trim().slice(0, 200);
      const message = String(data.message ?? "").trim().slice(0, 5000);

      if (!name || !EMAIL_RE.test(email) || message.length < 2) {
        return json({ error: "Please add your name, a valid email and a message." }, 400);
      }

      try {
        await env.SEND_EMAIL.send({
          to: CONTACT_TO,
          from: { email: CONTACT_FROM, name: "didnt.cyou contact form" },
          reply_to: email,
          subject: `New message from ${name} via didnt.cyou`,
          text: `Name: ${name}\nEmail: ${email}\n\n${message}\n`,
        });
        return json({ ok: true });
      } catch {
        return json({ error: "Could not send right now. Please try again in a moment." }, 502);
      }
    }

    return env.ASSETS.fetch(request);
  },
};
