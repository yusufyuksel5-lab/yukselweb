export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const { type, name, contact, service, details } = body;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${context.env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: "Yüksel Web Bildirim <onboarding@resend.dev>",
        to: ["tasarimyuksel57@gmail.com"],
        subject: type === "order" 
          ? `Yeni Siparis: ${name} (${service})` 
          : `Yeni Ileti: ${name}`,
        html: `
          <div style="font-family: sans-serif; padding: 20px; border: 1px solid #DCD9D0; border-radius: 6px; background: #F6F5F0;">
            <h2 style="color: #1B4332; margin-top: 0;">${type === "order" ? "Yeni Web Tasarım Siparişi" : "Yeni İletişim Mesajı"}</h2>
            <p><strong>Müşteri Adı / Firma:</strong> ${name}</p>
            <p><strong>İletişim Bilgisi:</strong> ${contact}</p>
            ${service ? `<p><strong>Seçilen Hizmet:</strong> ${service}</p>` : ""}
            <p><strong>Detaylar / Mesaj:</strong><br>${details.replace(/\n/g, "<br>")}</p>
          </div>
        `
      })
    });

    if (!res.ok) {
      const errData = await res.text();
      return new Response(JSON.stringify({ error: errData }), { status: 500 });
    }

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}