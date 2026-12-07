(() => {
  const grid = document.getElementById("portfolioGrid");
  if (!grid || !window.supabase) return;

  const db = window.supabase.createClient(
    "https://dbyfpcnlbhudpftmsets.supabase.co",
    "sb_publishable_Wzrerjnz6xZ5CB2IceJ1Fg_j3dSux0n"
  );

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);

  const safeProjectUrl = (value) => {
    try {
      const url = new URL(value);
      return ["https:", "http:"].includes(url.protocol) ? url.href : "";
    } catch {
      return "";
    }
  };

  async function loadPortfolio() {
    try {
      const { data: projects, error } = await db
        .from("portfolio_projects")
        .select("id,title,service,summary,details,project_url,created_at")
        .eq("published", true)
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (!projects?.length) {
        grid.innerHTML = '<div class="portfolio-empty-card"><strong>İlk projeler burada paylaşılacak.</strong><span>Yayınlanan işler hizmet kapsamı ve müşteri değerlendirmeleriyle burada görünür.</span><a class="btn btn-outline" href="panel.html">Müşteri Paneline Git</a></div>';
        return;
      }

      grid.innerHTML = projects.map((project) => {
        const projectUrl = safeProjectUrl(project.project_url);
        return `<article class="portfolio-card"><span class="sr-tag">${escapeHtml(project.service)}</span><h3>${escapeHtml(project.title)}</h3><p>${escapeHtml(project.summary)}</p><details><summary>Proje kapsamı ve sonuç</summary><p>${escapeHtml(project.details)}</p></details>${projectUrl ? `<a class="text-link" href="${escapeHtml(projectUrl)}" target="_blank" rel="noopener noreferrer">Canlı projeyi gör →</a>` : ""}<div class="review-area" data-id="${escapeHtml(project.id)}"><h4>Müşteri yorumları</h4><div class="review-list">Yorumlar yükleniyor…</div><form><label>Puan ve deneyiminizi paylaşın</label><select name="rating"><option value="5">★★★★★ · 5</option><option value="4">★★★★ · 4</option><option value="3">★★★ · 3</option><option value="2">★★ · 2</option><option value="1">★ · 1</option></select><textarea name="body" rows="3" maxlength="1000" minlength="12" placeholder="Teslim süreci, iş birliği ve sonuç hakkında…" required></textarea><button class="btn btn-dark btn-sm">Yorum Gönder</button><p class="review-feedback" aria-live="polite"></p></form></div></article>`;
      }).join("");

      const projectIds = projects.map((project) => project.id);
      const { data: reviews, error: reviewError } = await db
        .from("portfolio_reviews")
        .select("project_id,rating,body,created_at")
        .in("project_id", projectIds)
        .eq("approved", true)
        .order("created_at", { ascending: false });

      const reviewsByProject = new Map();
      if (!reviewError) {
        for (const review of reviews || []) {
          const entries = reviewsByProject.get(review.project_id) || [];
          entries.push(review);
          reviewsByProject.set(review.project_id, entries);
        }
      }

      for (const area of grid.querySelectorAll(".review-area")) {
        const projectReviews = reviewsByProject.get(area.dataset.id) || [];
        area.querySelector(".review-list").innerHTML = reviewError
          ? "Yorumlar şu anda yüklenemiyor."
          : projectReviews.length
            ? projectReviews.map((review) => `<blockquote><strong>Müşteri · ${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}</strong><p>${escapeHtml(review.body)}</p><small>${new Date(review.created_at).toLocaleDateString("tr-TR")}</small></blockquote>`).join("")
            : "Henüz yayınlanmış yorum yok.";

        area.querySelector("form").addEventListener("submit", async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const output = area.querySelector(".review-feedback");
          const { data: { user } } = await db.auth.getUser();
          if (!user) {
            output.textContent = "Yorum için önce müşteri hesabınızla giriş yapın.";
            location.href = "panel.html";
            return;
          }

          const { error: submitError } = await db.from("portfolio_reviews").insert({
            project_id: area.dataset.id,
            user_id: user.id,
            rating: Number(form.rating.value),
            body: form.body.value.trim()
          });
          output.textContent = submitError
            ? "Yorum kaydedilemedi. Lütfen tekrar deneyin."
            : "Yorumunuz alındı; yayından önce kontrol edilecek.";
          if (!submitError) form.reset();
        });
      }
    } catch {
      grid.innerHTML = '<p class="portfolio-empty">Portföy şu anda yüklenemiyor.</p>';
    }
  }

  loadPortfolio();
})();
