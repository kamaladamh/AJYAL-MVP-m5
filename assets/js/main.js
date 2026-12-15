(function () {
  var nav = document.querySelector("[data-nav]");
  var navToggle = document.querySelector("[data-nav-toggle]");
  var navMenu = document.querySelector("[data-nav-menu]");
  var routeTabs = Array.prototype.slice.call(document.querySelectorAll("[data-route-tab]"));
  var routeInput = document.querySelector("[data-route-input]");
  var formTitle = document.querySelector("[data-form-title]");
  var messageLabel = document.querySelector("[data-message-label]");
  var submitLabel = document.querySelector("[data-submit-label]");
  var form = document.querySelector("[data-lead-form]");
  var statusBox = document.querySelector("[data-form-status]");
  var isArabic = document.documentElement.lang === "ar";

  var routeCopy = isArabic ? {
    SolarCheck: {
      title: "اطلب فحص SOLARCHECK",
      label: "تفاصيل المبنى / الموقع",
      submit: "إرسال طلب SolarCheck"
    },
    Consultation: {
      title: "احجز استشارة",
      label: "نبذة عن المشروع",
      submit: "حجز الاستشارة"
    },
    Presentation: {
      title: "احجز عرضًا تقديميًا",
      label: "الفريق وسياق المشروع",
      submit: "طلب العرض التقديمي"
    }
  } : {
    SolarCheck: {
      title: "REQUEST A SOLARCHECK",
      label: "Building details / location",
      submit: "Submit SolarCheck Request"
    },
    Consultation: {
      title: "BOOK A CONSULTATION",
      label: "Project brief",
      submit: "Book Consultation"
    },
    Presentation: {
      title: "BOOK A PRESENTATION",
      label: "Team and project context",
      submit: "Request Presentation"
    }
  };

  function updateNav() {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 36);
  }

  function closeMenu() {
    if (!nav || !navMenu || !navToggle) return;
    nav.classList.remove("is-open");
    navMenu.classList.remove("is-open");
    document.body.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
    var label = navToggle.querySelector(".sr-only");
    if (label) label.textContent = isArabic ? "فتح القائمة" : "Open menu";
  }

  function setRoute(route) {
    var copy = routeCopy[route] || routeCopy.SolarCheck;
    routeTabs.forEach(function (tab) {
      var active = tab.getAttribute("data-route-tab") === route;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (routeInput) routeInput.value = route;
    if (formTitle) formTitle.textContent = copy.title;
    if (messageLabel) messageLabel.textContent = copy.label;
    if (submitLabel) submitLabel.textContent = copy.submit;
  }

  function showStatus(message, isError) {
    if (!statusBox) return;
    statusBox.textContent = message;
    statusBox.classList.add("is-visible");
    statusBox.classList.toggle("is-error", !!isError);
  }

  updateNav();
  window.addEventListener("scroll", updateNav, { passive: true });

  if (navToggle && navMenu && nav) {
    navToggle.addEventListener("click", function () {
      var open = !navMenu.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      navMenu.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      var label = navToggle.querySelector(".sr-only");
      if (label) label.textContent = open ? (isArabic ? "إغلاق القائمة" : "Close menu") : (isArabic ? "فتح القائمة" : "Open menu");
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", function (event) {
    var anchor = event.target.closest("a[href^='#']");
    if (!anchor) return;
    if (anchor.getAttribute("href") === "#") {
      event.preventDefault();
      return;
    }
    var route = anchor.getAttribute("data-route");
    if (route) setRoute(route === "solarcheck" ? "SolarCheck" : route);
    closeMenu();
  });

  routeTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      setRoute(tab.getAttribute("data-route-tab"));
    });
  });

  Array.prototype.slice.call(document.querySelectorAll("[data-tabs]")).forEach(function (tabs) {
    var buttons = Array.prototype.slice.call(tabs.querySelectorAll("[data-tab]"));
    var panels = Array.prototype.slice.call(tabs.querySelectorAll("[data-panel]"));
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var target = button.getAttribute("data-tab");
        buttons.forEach(function (item) {
          var active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-selected", active ? "true" : "false");
        });
        panels.forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-panel") !== target;
        });
      });
    });
  });

  var collectionCards = Array.prototype.slice.call(document.querySelectorAll("[data-collection]"));
  var collectionFilters = Array.prototype.slice.call(document.querySelectorAll("[data-collection-filter]"));

  function activateFirstVisibleCollection() {
    var activeVisible = false;
    collectionCards.forEach(function (card) {
      if (!card.hidden && card.classList.contains("is-active")) activeVisible = true;
    });
    if (activeVisible) return;
    collectionCards.some(function (card) {
      if (card.hidden) return false;
      card.classList.add("is-active");
      return true;
    });
  }

  function setCollectionFilter(filter) {
    collectionFilters.forEach(function (button) {
      var active = button.getAttribute("data-collection-filter") === filter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    collectionCards.forEach(function (card) {
      var group = card.getAttribute("data-collection-group") || "all";
      var visible = filter === "all" || group === filter;
      card.hidden = !visible;
      if (!visible) card.classList.remove("is-active");
    });
    activateFirstVisibleCollection();
  }

  collectionFilters.forEach(function (button) {
    button.addEventListener("click", function () {
      setCollectionFilter(button.getAttribute("data-collection-filter") || "all");
    });
  });

  collectionCards.forEach(function (card) {
    card.addEventListener("click", function () {
      collectionCards.forEach(function (item) {
        item.classList.remove("is-active");
      });
      card.classList.add("is-active");
    });
  });

  var catalogueFilter = document.querySelector("[data-catalogue-filter]");
  var colourFilter = document.querySelector("[data-colour-filter]");
  var catalogueItems = Array.prototype.slice.call(document.querySelectorAll("[data-catalogue-item]"));

  function optionCode(label) {
    var match = label.match(/\b(?:ME-T-\d-\d{3}|ME-\d{3}|LH-\d{3}|BL-\d{3}|[BDELMW]-\d{3})\b/);
    return match ? match[0] : "";
  }

  function optionColour(label, item) {
    var normalized = label.toLowerCase();
    var itemGroups = item ? item.getAttribute("data-catalogue-groups") || "" : "";
    if (normalized.indexOf("white") !== -1) return "white";
    if (normalized.indexOf("black") !== -1 || itemGroups.indexOf("black") !== -1) return "black";
    if (normalized.indexOf("grey") !== -1 || normalized.indexOf("gray") !== -1 || normalized.indexOf("granite") !== -1 || normalized.indexOf("telegrey") !== -1) return "grey";
    if (normalized.indexOf("blue") !== -1) return "blue";
    if (normalized.indexOf("moss") !== -1 || normalized.indexOf("green") !== -1) return "green";
    if (normalized.indexOf("amaranth") !== -1 || normalized.indexOf("red") !== -1) return "red";
    if (normalized.indexOf("pink") !== -1 || normalized.indexOf("purple") !== -1) return "pink";
    if (normalized.indexOf("terra") !== -1 || normalized.indexOf("terracotta") !== -1) return "terracotta";
    if (normalized.indexOf("gold") !== -1 || normalized.indexOf("ocher") !== -1 || normalized.indexOf("champagne") !== -1) return "gold";
    if (normalized.indexOf("sand") !== -1) return "sand";
    if (normalized.indexOf("clay") !== -1) return "clay";
    if (normalized.indexOf("bronze") !== -1) return "bronze";
    return "all";
  }

  function applyCatalogueFilters() {
    var category = catalogueFilter ? catalogueFilter.value : "all";
    var colour = colourFilter ? colourFilter.value : "all";
    catalogueItems.forEach(function (item) {
      var groups = (item.getAttribute("data-catalogue-groups") || "").split(/\s+/);
      var categoryMatch = category === "all" || groups.indexOf(category) !== -1;
      var options = Array.prototype.slice.call(item.querySelectorAll(".product-option"));
      var visibleOptions = 0;
      options.forEach(function (option) {
        var optionColourValue = option.getAttribute("data-option-colour") || "all";
        var colourMatch = colour === "all" || optionColourValue === colour;
        option.hidden = !colourMatch;
        if (colourMatch) visibleOptions += 1;
      });
      item.hidden = !categoryMatch || (colour !== "all" && visibleOptions === 0);
      if (!item.hidden && colour !== "all" && visibleOptions > 0) item.open = true;
    });
  }

  var optionToneMap = {
    "light granite": "#bbb9b2",
    "dark granite": "#5c5c59",
    "mist blue": "#8fa8ad",
    "midday blue": "#416c80",
    "spring moss": "#77816c",
    "sand": "#c5a77d",
    "clay": "#a9694f",
    "light bronze": "#ad8c6d",
    "dark bronze": "#604b3d",
    "bronze": "#86664d",
    "ocher": "#a9794e",
    "light terra": "#bb735e",
    "dark terra": "#7a4137",
    "window grey": "#888a86",
    "silver grey": "#a5a6a2",
    "telegrey": "#777f80",
    "dark grey": "#444746",
    "pastel blue": "#83a6b0",
    "sea blue": "#477d91",
    "bright deep blue": "#24516e",
    "gentian blue": "#244862",
    "sapphire blue": "#183c55",
    "slate grey": "#586063",
    "golden": "#b78c54",
    "light champagne": "#d1bd99",
    "champagne": "#bba27b",
    "terracotta": "#a8432c",
    "dark terracotta": "#77382b",
    "purple pink": "#8b596d",
    "light amaranth red": "#a64e5a",
    "amaranth red": "#84333e",
    "white": "#ecebe6",
    "black": "#171717"
  };

  var productImageMap = {};

  function optionTone(label, index) {
    var normalized = label.toLowerCase();
    var keys = Object.keys(optionToneMap);
    for (var i = 0; i < keys.length; i += 1) {
      if (normalized.indexOf(keys[i]) !== -1) return optionToneMap[keys[i]];
    }
    var fallback = ["#d3ad7a", "#a9794e", "#a8432c", "#013b5c", "#4598c9", "#77736c"];
    return fallback[index % fallback.length];
  }

  catalogueItems.forEach(function (item) {
    var source = item.querySelector(".catalogue-media .pattern, .catalogue-media img");
    var options = Array.prototype.slice.call(item.querySelectorAll(".catalogue-detail .check-group > span, .catalogue-detail .check-group > a"));
    options.forEach(function (option, index) {
      if (option.querySelector(".option-visual")) return;
      var label = option.textContent.trim();
      var code = option.getAttribute("data-product-code") || optionCode(label);
      var wp = option.getAttribute("data-option-wp") || "";
      var visual = document.createElement("span");
      var imageSrc = option.getAttribute("data-product-image") || productImageMap[code] || "";
      var texture = imageSrc ? document.createElement("img") : source ? source.cloneNode(true) : document.createElement("span");
      visual.className = "option-visual";
      texture.classList.add("option-texture");
      if (imageSrc) {
        texture.src = imageSrc;
      texture.alt = isArabic
        ? "لوح سولاريكس " + label
        : "Solarix " + label + " product panel";
        texture.loading = "lazy";
        texture.decoding = "async";
      } else if (source) {
        texture.style.backgroundImage = window.getComputedStyle(source).backgroundImage;
      }
      visual.style.setProperty("--option-tone", optionTone(label, index));
      visual.appendChild(texture);

      var copy = document.createElement("span");
      copy.className = "option-name";
      copy.textContent = label;
      if (wp) {
        var energy = document.createElement("span");
        energy.className = "option-wp";
        energy.textContent = wp;
        copy.appendChild(energy);
      }
      option.textContent = "";
      option.classList.add("product-option");
      option.setAttribute("data-option-colour", option.getAttribute("data-option-colour") || optionColour(label, item));
      if (code) option.setAttribute("data-option-code", code);
      option.appendChild(visual);
      option.appendChild(copy);
    });
  });

  Array.prototype.slice.call(document.querySelectorAll(".catalogue-external")).forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.stopPropagation();
    });
  });

  if (catalogueFilter) catalogueFilter.addEventListener("change", applyCatalogueFilters);
  if (colourFilter) colourFilter.addEventListener("change", applyCatalogueFilters);
  applyCatalogueFilters();

  if (!isArabic && nav) {
    var navInner = nav.querySelector(".nav-inner");
    if (navInner && !navInner.querySelector(".language-switch")) {
      var languageSwitch = document.createElement("a");
      var currentFile = window.location.pathname.split("/").pop() || "index.html";
      languageSwitch.className = "language-switch";
      languageSwitch.href = "ar/" + currentFile + window.location.hash;
      languageSwitch.lang = "ar";
      languageSwitch.dir = "rtl";
      languageSwitch.setAttribute("aria-label", "النسخة العربية");
      languageSwitch.textContent = "ع";
      navInner.appendChild(languageSwitch);
    }
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      if (!window.fetch) return;
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      showStatus(isArabic ? "جارٍ إرسال طلبك..." : "Sending your request...", false);
      fetch(form.getAttribute("action"), {
        method: "POST",
        body: new FormData(form),
        headers: { "Accept": "application/json" }
      })
        .then(function (response) { return response.json(); })
        .then(function (data) {
          if (!data.ok) throw new Error(data.message || (isArabic ? "تعذر إرسال الطلب." : "Unable to send request."));
          showStatus(isArabic ? "تم استلام طلبك. سيتواصل معك المختص المناسب من أجيال خلال يوم عمل واحد." : "Request received. The right AJYAL specialist will be in touch within one business day.", false);
          form.reset();
          setRoute("SolarCheck");
        })
        .catch(function (error) {
          showStatus(error.message || (isArabic ? "تعذر إرسال الطلب. يرجى التواصل عبر sales@ajyal.com.sa." : "Unable to send request. Please email sales@ajyal.com.sa."), true);
        });
    });
  }

  var productGalleries = Array.prototype.slice.call(document.querySelectorAll(".product-scroll-gallery"));
  productGalleries.forEach(function (gallery, galleryIndex) {
    var slides = Array.prototype.slice.call(gallery.querySelectorAll("figure"));
    if (!slides.length) return;

    var dots = document.createElement("div");
    dots.className = "product-gallery-dots";
    dots.setAttribute("role", "tablist");
    dots.setAttribute("aria-label", isArabic ? "اختر صورة المنتج" : "Choose product image");

    var activeIndex = 0;
    var pointerStart = null;
    var autoplayTimer = null;
    var autoplayDelay = 3000;
    var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function stopAutoplay() {
      if (autoplayTimer !== null) {
        window.clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    function startAutoplay() {
      stopAutoplay();
      if (reducedMotion || document.hidden || slides.length < 2) return;
      if (gallery.contains(document.activeElement)) return;
      if (gallery.matches && gallery.matches(":hover")) return;
      autoplayTimer = window.setInterval(function () {
        selectSlide(activeIndex + 1);
      }, autoplayDelay);
    }

    function restartAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    var controls = slides.map(function (slide, slideIndex) {
      var slideId = "product-slide-" + galleryIndex + "-" + slideIndex;
      var button = document.createElement("button");
      slide.id = slideId;
      button.type = "button";
      button.className = "product-gallery-dot";
      button.setAttribute("role", "tab");
      button.setAttribute("aria-controls", slideId);
      button.setAttribute("aria-label", "Show image " + (slideIndex + 1) + " of " + slides.length);
      button.addEventListener("click", function () {
        selectSlide(slideIndex);
        restartAutoplay();
      });
      dots.appendChild(button);
      return button;
    });

    function selectSlide(nextIndex, moveFocus) {
      activeIndex = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        var isActive = slideIndex === activeIndex;
        slide.classList.toggle("is-active", isActive);
        slide.setAttribute("aria-hidden", isActive ? "false" : "true");
      });
      controls.forEach(function (button, buttonIndex) {
        var isActive = buttonIndex === activeIndex;
        button.setAttribute("aria-selected", isActive ? "true" : "false");
        button.tabIndex = isActive ? 0 : -1;
      });
      if (moveFocus) controls[activeIndex].focus();
    }

    dots.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        selectSlide(activeIndex + 1, true);
        restartAutoplay();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        selectSlide(activeIndex - 1, true);
        restartAutoplay();
      } else if (event.key === "Home") {
        event.preventDefault();
        selectSlide(0, true);
        restartAutoplay();
      } else if (event.key === "End") {
        event.preventDefault();
        selectSlide(slides.length - 1, true);
        restartAutoplay();
      }
    });

    gallery.addEventListener("pointerdown", function (event) {
      stopAutoplay();
      pointerStart = event.clientX;
    });
    gallery.addEventListener("pointerup", function (event) {
      if (pointerStart === null) {
        startAutoplay();
        return;
      }
      var distance = event.clientX - pointerStart;
      pointerStart = null;
      if (Math.abs(distance) >= 48) {
        selectSlide(distance < 0 ? activeIndex + 1 : activeIndex - 1);
      }
      startAutoplay();
    });
    gallery.addEventListener("pointercancel", function () {
      pointerStart = null;
      startAutoplay();
    });
    gallery.addEventListener("mouseenter", stopAutoplay);
    gallery.addEventListener("mouseleave", startAutoplay);
    gallery.addEventListener("focusin", stopAutoplay);
    gallery.addEventListener("focusout", function () {
      window.setTimeout(function () {
        if (!gallery.contains(document.activeElement)) startAutoplay();
      }, 0);
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });

    gallery.classList.add("is-enhanced");
    gallery.appendChild(dots);
    selectSlide(0);
    startAutoplay();
  });

  var infoIconPaths = {
    code: '<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h5"/>',
    colour: '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.6-1.4-.4-.4-.6-.9-.6-1.4a2 2 0 0 1 2-2h2.1A5.1 5.1 0 0 0 22 10.1 8.1 8.1 0 0 0 12 2z"/>',
    appearance: '<path d="m12 3-1.9 4.6L5.5 9.5l4.6 1.9L12 16l1.9-4.6 4.6-1.9-4.6-1.9z"/><path d="m5 15-.8 2.2L2 18l2.2.8L5 21l.8-2.2L8 18l-2.2-.8z"/>',
    size: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
    power: '<path d="M13 2 4.1 14h7.2L11 22l8.9-12h-7.2z"/>',
    carbon: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 2 17 2c1 4.5-1 8-4 10"/><path d="M2 21c0-3 1.9-5.5 5-7"/>',
    tree: '<path d="m12 2-4 6h3l-4 6h4v8h2v-8h4l-4-6h3z"/>'
  };

  function iconForInfo(label) {
    var normalized = label.toLowerCase();
    var iconName = "code";
    if (normalized.indexOf("colour") !== -1) iconName = "colour";
    else if (normalized.indexOf("appearance") !== -1) iconName = "appearance";
    else if (normalized.indexOf("sizing") !== -1) iconName = "size";
    else if (normalized.indexOf("power") !== -1) iconName = "power";
    else if (normalized.indexOf("co2") !== -1 || normalized.indexOf("emission") !== -1) iconName = "carbon";
    else if (normalized.indexOf("tree") !== -1) iconName = "tree";
    return '<span class="product-info-icon" aria-hidden="true"><svg viewBox="0 0 24 24">' + infoIconPaths[iconName] + "</svg></span>";
  }

  Array.prototype.slice.call(document.querySelectorAll(".product-accordion dl > div")).forEach(function (row) {
    var term = row.querySelector("dt");
    if (!term || row.querySelector(".product-info-icon")) return;
    row.insertAdjacentHTML("afterbegin", iconForInfo(term.textContent));
  });

  Array.prototype.slice.call(document.querySelectorAll(".product-related-card")).forEach(function (card) {
    if ((card.getAttribute("href") || "").indexOf("BIPV-Solar-products.html") !== -1) {
      card.classList.add("is-catalogue");
    }
  });

  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }
})();
