document.addEventListener("DOMContentLoaded", () => {
  const carousel = document.querySelector(".home-carousel");
  if (!carousel) return;

  const slides = Array.from(carousel.querySelectorAll(".home-carousel-slide"));
  const dots = Array.from(carousel.querySelectorAll(".home-carousel-dot"));
  const arrows = carousel.querySelectorAll(".home-carousel-arrow");
  if (slides.length < 2 || dots.length !== slides.length) return;

  const mobileQuery = window.matchMedia("(max-width: 650px)");
  slides.forEach((slide) => {
    slide.dataset.desktopAlt = slide.alt;
  });

  const updateSlideAlts = () => {
    slides.forEach((slide) => {
      slide.alt = mobileQuery.matches ? slide.dataset.mobileAlt : slide.dataset.desktopAlt;
    });
  };
  updateSlideAlts();
  mobileQuery.addEventListener("change", updateSlideAlts);

  let activeIndex = 0;
  const showSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === activeIndex;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-pressed", String(isActive));
    });
  };

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => showSlide(index));
  });

  arrows.forEach((arrow) => {
    arrow.addEventListener("click", () => {
      showSlide(activeIndex + Number(arrow.dataset.carouselDirection));
    });
  });

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.setInterval(() => showSlide(activeIndex + 1), 6000);
  }
});
