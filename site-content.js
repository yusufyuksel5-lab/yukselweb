(() => {
  const API = "https://dbyfpcnlbhudpftmsets.supabase.co/rest/v1/site_content?id=eq.1&select=content";
  const KEY = "sb_publishable_Wzrerjnz6xZ5CB2IceJ1Fg_j3dSux0n";
  const digits = (value) => String(value || "").replace(/\D/g, "");
  const hex = (value) => /^#[0-9a-f]{6}$/i.test(String(value || ""));
  async function applySiteContent() {
    try {
      const response = await fetch(API, {headers: {apikey: KEY, Accept: "application/json"}, cache: "no-store"});
      if (!response.ok) return;
      const rows = await response.json();
      const content = rows?.[0]?.content;
      if (!content || typeof content !== "object") return;
      document.querySelectorAll("[data-site-key]").forEach((element) => {
        const value = content[element.dataset.siteKey];
        if (typeof value === "string") element.textContent = value;
      });
      const phone = String(content["contact.phoneE164"] || "").replace(/[^+\d]/g, "");
      const whatsapp = digits(content["contact.whatsappNumber"]);
      const message = String(content["contact.whatsappMessage"] || "Merhaba, web projem hakkında bilgi almak istiyorum.");
      document.querySelectorAll('[data-site-action="phone"]').forEach((element) => {
        if (phone.length >= 10) element.setAttribute("href", `tel:${phone}`);
      });
      document.querySelectorAll('[data-site-action="whatsapp"]').forEach((element) => {
        if (whatsapp.length >= 10) element.setAttribute("href", `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`);
      });
      document.querySelectorAll('[data-site-action="instagram"]').forEach((element) => {
        const url = content["social.instagram"];
        if (typeof url === "string" && /^https:\/\//i.test(url)) element.setAttribute("href", url);
      });
      document.querySelectorAll('[data-site-action="tiktok"]').forEach((element) => {
        const url = content["social.tiktok"];
        if (typeof url === "string" && /^https:\/\//i.test(url)) element.setAttribute("href", url);
      });
      const page = document.body.dataset.sitePage;
      const title = content[`seo.${page}.title`];
      const description = content[`seo.${page}.description`];
      if (typeof title === "string" && title.trim()) {
        document.title = title;
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) ogTitle.setAttribute("content", title);
      }
      if (typeof description === "string" && description.trim()) {
        const meta = document.querySelector('meta[name="description"]');
        if (meta) meta.setAttribute("content", description);
        const ogDescription = document.querySelector('meta[property="og:description"]');
        if (ogDescription) ogDescription.setAttribute("content", description);
      }
      if (hex(content["theme.accent"])) document.documentElement.style.setProperty("--accent", content["theme.accent"]);
      if (hex(content["theme.accentDark"])) document.documentElement.style.setProperty("--accent-dark", content["theme.accentDark"]);
    } catch (error) {
      console.warn("Site içeriği varsayılan HTML metinleriyle gösteriliyor.", error);
    }
  }
  applySiteContent();
})();