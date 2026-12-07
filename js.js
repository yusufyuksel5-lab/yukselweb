document.addEventListener("DOMContentLoaded", () => {
    const PHONE_NUMBER = "905536983805";
    const CALL_NUMBER = "+905536983805";

    // 1. Üst Sayfa İlerleme Çubuğu (.progress-line)
    const progressLine = document.querySelector(".progress-line");
    if (progressLine) {
        window.addEventListener("scroll", () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
            progressLine.style.width = `${scrollPercent}%`;
        }, { passive: true });
    }

    // 2. Sıkça Sorulan Sorular (SSS) Akordeon Kontrolü
    const accItems = document.querySelectorAll(".acc-item");
    accItems.forEach((item) => {
        const btn = item.querySelector(".acc-btn");
        const panel = item.querySelector(".acc-panel");

        if (btn && panel) {
            btn.addEventListener("click", () => {
                const isOpen = item.classList.contains("active");

                accItems.forEach((otherItem) => {
                    otherItem.classList.remove("active");
                    const otherPanel = otherItem.querySelector(".acc-panel");
                    if (otherPanel) otherPanel.style.maxHeight = null;
                });

                if (!isOpen) {
                    item.classList.add("active");
                    panel.style.maxHeight = panel.scrollHeight + "px";
                }
            });
        }
    });

    // 3. Konuma / Hizmete Göre Özelleştirilmiş WhatsApp Yönlendirmesi
    const messageMap = {
        "hero": "Merhaba Yüksel Tasarım & Web, işletmem için ücretsiz web sitesi ön taslağı hakkında bilgi almak istiyorum.",
        "kurumsal": "Merhaba, Kurumsal Web Sitesi Tasarımı hizmetiniz hakkında detaylı bilgi ve fiyat teklifi alabilir miyim?",
        "landing": "Merhaba, Yüksek Dönüşümlü Tanıtım Sayfası (Landing Page) tasarımınız hakkında bilgi almak istiyorum.",
        "redesign": "Merhaba, mevcut web sitemizi yenilemek (Redesign) için görüşmek istiyorum.",
        "panel": "Merhaba, Özel Yönetim Panelli web sitesi çözümünüz hakkında bilgi alabilir miyim?",
        "taslak": "Merhaba, işletmeme özel ücretsiz ana sayfa ön taslağı oluşturmanız için görüşebilir miyiz?",
        "genel": "Merhaba Yüksel Tasarım & Web, web tasarım hizmetleriniz hakkında bilgi almak istiyorum."
    };

    const wpButtons = document.querySelectorAll(".wp-trigger");
    wpButtons.forEach((btn) => {
        const source = btn.getAttribute("data-source") || "genel";
        const text = messageMap[source] || messageMap["genel"];
        // DÜZELTME: https://wa.me/ sonrasına / eklendi
        const wpUrl = `https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(text)}`;

        if (btn.tagName === "A") {
            btn.setAttribute("href", wpUrl);
            btn.setAttribute("target", "_blank");
            btn.setAttribute("rel", "noopener noreferrer");
        }

        btn.addEventListener("click", (e) => {
            if (btn.tagName !== "A") {
                e.preventDefault();
                window.open(wpUrl, "_blank", "noopener,noreferrer");
            }
        });
    });

    // 4. Telefon Arama Butonları (.call-trigger)
    const callButtons = document.querySelectorAll(".call-trigger");
    callButtons.forEach((btn) => {
        if (btn.tagName === "A") {
            btn.setAttribute("href", `tel:${CALL_NUMBER}`);
        } else {
            btn.addEventListener("click", (e) => {
                e.preventDefault();
                window.location.href = `tel:${CALL_NUMBER}`;
            });
        }
    });

    // 5. Hero Tarayıcı Önizlemesi İçin Hafif 3D Etkileşim
    const previewCard = document.querySelector(".studio-preview");
    if (previewCard && window.innerWidth >= 900) {
        previewCard.addEventListener("mousemove", (e) => {
            const rect = previewCard.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            previewCard.style.transform = `perspective(1000px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg)`;
        });

        previewCard.addEventListener("mouseleave", () => {
            previewCard.style.transform = "perspective(1000px) rotateY(0deg) rotateX(0deg)";
        });
    }
});