document.addEventListener("DOMContentLoaded", () => {
    const wpButtons = document.querySelectorAll(".wp-trigger");
    wpButtons.forEach((btn) => {
        const source = btn.getAttribute("data-source") || "genel";
        btn.addEventListener("click", () => {
            logInteraction("whatsapp", source);
        });
    });

    const callButtons = document.querySelectorAll(".call-trigger");
    callButtons.forEach((btn) => {
        const source = btn.getAttribute("data-source") || "genel";
        btn.addEventListener("click", () => {
            logInteraction("call", source);
        });
    });

    function logInteraction(type, source) {
        console.log(`[Etkileşim] Tür: ${type} | Konum: ${source}`);
    }
});
