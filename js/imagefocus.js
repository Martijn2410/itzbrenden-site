function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const closeBtn = document.querySelector(".imageClose");

  const openLightbox = (src, title) => {
    lightboxImg.src = src;
    lightboxTitle.textContent = title;
    lightbox.classList.add("is-open");
  };

  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
  };

  document.querySelectorAll(".thumbnail").forEach((thumb) => {
    thumb.addEventListener("click", () => {
      if (window.matchMedia("(min-width: 911px)").matches) return;

      const title = thumb
        .closest(".image-containerNoEffect")
        .querySelector(".image-title").textContent;
      openLightbox(thumb.src, title);
    });
  });

  document.getElementById("portfolio-fullscreen")?.addEventListener("click", () => {
    const featureImage = document.getElementById("portfolio-feature-image");
    const featureTitle = document.getElementById("portfolio-feature-title");

    if (featureImage?.src && featureTitle?.textContent) {
      openLightbox(featureImage.src, featureTitle.textContent);
    }
  });

  closeBtn?.addEventListener("click", closeLightbox);

  lightbox?.addEventListener("click", (e) => {
    if (e.target !== lightboxImg && e.target !== closeBtn && e.target !== lightboxTitle) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLightbox();
    }
  });
}