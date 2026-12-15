function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxVideo = document.getElementById("lightbox-video");
  const lightboxTitle = document.getElementById("lightbox-title");
  const closeBtn = document.querySelector(".imageClose");

  const stopLightboxVideo = () => {
    if (!lightboxVideo) return;

    lightboxVideo.pause();
    lightboxVideo.removeAttribute("src");
    lightboxVideo.load();
    lightboxVideo.hidden = true;
  };

  const openLightbox = (src, title, isVideo = false) => {
    if (isVideo) {
      if (!lightboxVideo) {
        console.error("Portfolio video lightbox is missing.");
        return;
      }

      lightboxImg.hidden = true;
      lightboxVideo.hidden = false;
      lightboxVideo.src = src;
      lightboxVideo.setAttribute("aria-label", title);
      lightboxVideo.load();
    } else {
      stopLightboxVideo();
      lightboxImg.hidden = false;
      lightboxImg.src = src;
      lightboxImg.alt = title;
    }

    lightboxTitle.textContent = title;
    lightbox.classList.add("is-open");
  };

  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
    stopLightboxVideo();
  };

  document.querySelectorAll(".thumbnail").forEach((thumb) => {
    thumb.addEventListener("click", () => {
      if (window.matchMedia("(min-width: 911px)").matches) return;

      const title = thumb
        .closest(".image-containerNoEffect")
        .querySelector(".image-title").textContent;
      openLightbox(thumb.currentSrc || thumb.src, title, thumb.tagName === "VIDEO");
    });
  });

  document.getElementById("portfolio-fullscreen")?.addEventListener("click", () => {
    const featureImage = document.getElementById("portfolio-feature-image");
    const featureVideo = document.getElementById("portfolio-feature-video");
    const featureTitle = document.getElementById("portfolio-feature-title");

    if (!featureTitle?.textContent) return;

    if (featureVideo && !featureVideo.hidden && (featureVideo.currentSrc || featureVideo.src)) {
      openLightbox(featureVideo.currentSrc || featureVideo.src, featureTitle.textContent, true);
    } else if (featureImage && !featureImage.hidden && featureImage.src) {
      openLightbox(featureImage.src, featureTitle.textContent);
    }
  });

  closeBtn?.addEventListener("click", closeLightbox);

  lightbox?.addEventListener("click", (e) => {
    if (
      e.target !== lightboxImg &&
      e.target !== lightboxVideo &&
      e.target !== closeBtn &&
      e.target !== lightboxTitle
    ) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLightbox();
    }
  });
}