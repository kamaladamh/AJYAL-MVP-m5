(function () {
  "use strict";

  document.querySelectorAll(".product-detail-refined .product-scroll-gallery, .project-detail-refined .product-scroll-gallery").forEach(function (gallery) {
    gallery.querySelectorAll("img").forEach(function (image) {
      image.draggable = false;
    });

    gallery.addEventListener("dragstart", function (event) {
      event.preventDefault();
    });

    gallery.addEventListener("pointerdown", function (event) {
      if (event.button !== undefined && event.button !== 0) return;
      if (gallery.setPointerCapture) {
        gallery.setPointerCapture(event.pointerId);
      }
    });
  });
})();
