const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.querySelectorAll("[data-rotator]").forEach((rotator) => {
  const slides = Array.from(rotator.querySelectorAll("[data-rotator-slide]"));
  const indicators = Array.from(rotator.querySelectorAll("[data-rotator-to]"));
  if (slides.length < 2) return;

  const interval = Number(rotator.dataset.rotatorInterval) || 5000;
  let activeIndex = Math.max(0, slides.findIndex((slide) => !slide.hidden));
  let timer;
  let paused = false;

  function showSlide(index) {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.hidden = slideIndex !== activeIndex;
    });
    indicators.forEach((indicator, indicatorIndex) => {
      const active = indicatorIndex === activeIndex;
      indicator.setAttribute("aria-pressed", String(active));
      indicator.classList.toggle("active", active);
    });
  }

  function stopRotation() {
    clearInterval(timer);
    timer = undefined;
  }

  function startRotation() {
    stopRotation();
    if (paused || reducedMotion || document.hidden) return;
    timer = setInterval(() => showSlide(activeIndex + 1), interval);
  }

  rotator.querySelector("[data-rotator-previous]")?.addEventListener("click", () => {
    showSlide(activeIndex - 1);
    startRotation();
  });
  rotator.querySelector("[data-rotator-next]")?.addEventListener("click", () => {
    showSlide(activeIndex + 1);
    startRotation();
  });
  indicators.forEach((indicator) => {
    indicator.addEventListener("click", () => {
      showSlide(Number(indicator.dataset.rotatorTo));
      startRotation();
    });
  });

  rotator.addEventListener("mouseenter", () => {
    paused = true;
    stopRotation();
  });
  rotator.addEventListener("mouseleave", () => {
    paused = false;
    startRotation();
  });
  rotator.addEventListener("focusin", () => {
    paused = true;
    stopRotation();
  });
  rotator.addEventListener("focusout", (event) => {
    if (!rotator.contains(event.relatedTarget)) {
      paused = false;
      startRotation();
    }
  });
  document.addEventListener("visibilitychange", startRotation);

  showSlide(activeIndex);
  startRotation();
});
