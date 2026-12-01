/**
 * Interactive Portfolio Application — Rajnish Rabha
 * Inspired by Zenit Studio (zenitstudio.webflow.io)
 */

(function () {
  "use strict";

  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const { profile, workflowSteps, projects } = data;

  const state = {
    category: "All",
    tool: "All",
    search: "",
    view: "grid",
    activeProject: null,
    lightboxImages: [],
    lightboxTitle: "",
    lightboxIndex: 0
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */

  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function normalizeToolName(tool) {
    const t = tool.toLowerCase();
    if (t.includes("3ds")) return "3ds Max";
    if (t.includes("d5")) return "D5 Render";
    if (t.includes("sketchup")) return "SketchUp Pro";
    if (t.includes("lumion")) return "Lumion 12";
    if (t.includes("vray")) return "V-Ray Next";
    if (t.includes("photoshop")) return "Photoshop";
    if (t.includes("lightroom")) return "Lightroom";
    return tool;
  }

  function getProjectNormalizedTools(project) {
    return Array.from(new Set((project.tools || []).map(normalizeToolName)));
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (v === null || v === undefined) return;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k.startsWith("on") && typeof v === "function") {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else {
        node.setAttribute(k, v);
      }
    });
    children.forEach((child) => {
      if (typeof child === "string") node.appendChild(document.createTextNode(child));
      else if (child) node.appendChild(child);
    });
    return node;
  }

  /* ------------------------------------------------------------------------
     1. Navbar Scroll Adaptation & Mobile Drawer
     ------------------------------------------------------------------------ */

  function initNavbar() {
    const navbar = qs("#nav-bar");
    const hero = qs("#hero-section");
    const mobileToggle = qs("#mobileToggle");
    const mobileDrawer = qs("#mobileDrawer");

    function updateNav() {
      const threshold = hero ? Math.max(80, hero.offsetHeight * 0.65) : 120;
      navbar.classList.toggle("is-scrolled", window.scrollY > threshold);
    }

    window.addEventListener("scroll", updateNav, { passive: true });
    updateNav();

    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener("click", () => {
        const isOpen = mobileDrawer.classList.toggle("is-open");
        mobileToggle.setAttribute("aria-expanded", String(isOpen));
        document.body.classList.toggle("modal-open", isOpen);
      });

      qsa("a", mobileDrawer).forEach((link) => {
        link.addEventListener("click", () => {
          mobileDrawer.classList.remove("is-open");
          mobileToggle.setAttribute("aria-expanded", "false");
          document.body.classList.remove("modal-open");
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Hero Signature Render Switcher
     ------------------------------------------------------------------------ */

  function initHero() {
    const slides = qsa(".hero-slide");
    const buttons = qsa(".hero-switcher__btn");
    const caption = qs("#heroSlideCaption");
    if (!slides.length) return;

    let current = 0;
    let timer = null;

    function setSlide(idx) {
      current = idx;
      slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
      buttons.forEach((b, i) => b.classList.toggle("is-active", i === idx));
      if (caption && buttons[idx]) {
        caption.textContent = buttons[idx].dataset.caption || "";
      }
    }

    function startTimer() {
      stopTimer();
      timer = window.setInterval(() => {
        setSlide((current + 1) % slides.length);
      }, 6000);
    }

    function stopTimer() {
      if (timer) window.clearInterval(timer);
    }

    buttons.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        setSlide(idx);
        startTimer();
      });
    });

    setSlide(0);
    startTimer();
  }

  /* ------------------------------------------------------------------------
     3. Scroll-Driven Reveal Masks & Subtle Background Parallax
     ------------------------------------------------------------------------ */

  function initScrollShowcase() {
    const showcases = qsa(".reveal-showcase");
    if (!showcases.length) return;

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
            }
          });
        },
        { threshold: 0.28 }
      );
      showcases.forEach((sec) => obs.observe(sec));
    } else {
      showcases.forEach((sec) => sec.classList.add("is-revealed"));
    }

    // Subtle scroll zoom on showcase background images
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const vh = window.innerHeight || 900;
        showcases.forEach((sec) => {
          const img = qs(".reveal-showcase__bg", sec);
          if (!img) return;
          const rect = sec.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < vh) {
            const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
            const scale = 1.01 + progress * 0.055;
            img.style.transform = `scale(${scale.toFixed(4)})`;
          }
        });
        ticking = false;
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------------------
     4. Artist Statement Toggle
     ------------------------------------------------------------------------ */

  function initBioToggle() {
    const btn = qs("#bioToggleBtn");
    const drawer = qs("#bioDrawer");
    const bioText = qs("#bioText");
    if (!btn || !drawer) return;

    if (bioText) bioText.textContent = profile.bio;

    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      drawer.hidden = expanded;
      btn.textContent = expanded ? "Read Artist Statement" : "Hide Artist Statement";
    });
  }

  /* ------------------------------------------------------------------------
     5. 4-Column Featured Accordion Strip (Zenit Signature)
     ------------------------------------------------------------------------ */

  function renderFeaturedStrip() {
    const container = qs("#projectAccordion");
    if (!container) return;

    const featured = projects.filter((p) => p.featured).slice(0, 4);
    container.innerHTML = "";

    featured.forEach((proj) => {
      const slice = el(
        "button",
        {
          type: "button",
          class: "project-slice",
          "aria-label": `Open ${proj.title} case study`,
          onClick: () => openProjectModal(proj)
        },
        [
          el("img", {
            class: "project-slice__img",
            src: proj.cover,
            alt: proj.title,
            loading: "lazy",
            referrerpolicy: "no-referrer"
          }),
          el("div", { class: "project-slice__scrim" }),
          el("div", { class: "project-slice__content" }, [
            el("span", {
              class: "eyebrow eyebrow--light",
              text: `${proj.category} · ${proj.year}`
            }),
            el("h3", { class: "project-slice__title", text: proj.title }),
            el("div", {
              class: "project-slice__meta",
              text: `${proj.location} | ${getProjectNormalizedTools(proj).join(" · ") || "3D Visualization"}`
            }),
            el("div", { class: "project-slice__line" })
          ])
        ]
      );
      container.appendChild(slice);
    });
  }

  /* ------------------------------------------------------------------------
     6. Walkthrough Films Strip (5 Video Projects)
     ------------------------------------------------------------------------ */

  function renderWalkthroughFilms() {
    const grid = qs("#filmsGrid");
    if (!grid) return;

    const filmProjects = projects.filter((p) => p.videos && p.videos.length > 0);
    grid.innerHTML = "";

    filmProjects.forEach((proj) => {
      const card = el(
        "button",
        {
          type: "button",
          class: "film-card",
          "aria-label": `Play 3D walkthrough film for ${proj.title}`,
          onClick: () => openProjectModal(proj, { focusVideo: true })
        },
        [
          el("div", { class: "film-card__media" }, [
            el("img", {
              src: proj.cover,
              alt: `${proj.title} walkthrough preview`,
              loading: "lazy",
              referrerpolicy: "no-referrer"
            }),
            el("span", { class: "film-card__play", "aria-hidden": "true", text: "▶" })
          ]),
          el("div", { class: "film-card__body" }, [
            el("span", { class: "eyebrow", text: `Walkthrough Film · ${proj.year}` }),
            el("div", { class: "film-card__title", text: proj.title }),
            el("div", {
              class: "film-card__tools",
              text: `${getProjectNormalizedTools(proj).join(" · ")} · ${proj.images.length} Plates`
            })
          ])
        ]
      );
      grid.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     7. Complete 31-Project Archive (Dynamic Filter, Search, View Toggle)
     ------------------------------------------------------------------------ */

  function getFilteredProjects() {
    return projects.filter((p) => {
      if (state.category === "Walkthrough Films") {
        if (!p.videos || p.videos.length === 0) return false;
      } else if (state.category !== "All") {
        if (p.category !== state.category) return false;
      }

      if (state.tool !== "All") {
        const normalized = getProjectNormalizedTools(p);
        if (!normalized.includes(state.tool)) return false;
      }

      if (state.search.trim()) {
        const q = state.search.trim().toLowerCase();
        const haystack = [
          p.title,
          p.category,
          p.location,
          p.description,
          ...(p.tools || []),
          ...(p.tags || []),
          ...(p.fields || [])
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }

  function initArchiveControls() {
    const tabsWrap = qs("#categoryTabs");
    const toolsWrap = qs("#toolPills");
    const searchInput = qs("#archiveSearch");
    const viewButtons = qsa(".view-switch__btn");

    const categories = [
      "All",
      "Residential",
      "Cultural & Civic",
      "Hospitality & F&B",
      "Interiors",
      "Commercial & Institutional",
      "Sports & Institutional",
      "Walkthrough Films"
    ];

    if (tabsWrap) {
      tabsWrap.innerHTML = "";
      categories.forEach((cat) => {
        const count =
          cat === "All"
            ? projects.length
            : cat === "Walkthrough Films"
              ? projects.filter((p) => p.videos && p.videos.length > 0).length
              : projects.filter((p) => p.category === cat).length;

        const btn = el("button", {
          type: "button",
          class: `filter-tab${cat === state.category ? " is-active" : ""}`,
          text: `${cat} (${count})`,
          onClick: () => {
            state.category = cat;
            qsa(".filter-tab", tabsWrap).forEach((b) => b.classList.remove("is-active"));
            btn.classList.add("is-active");
            renderArchive();
          }
        });
        tabsWrap.appendChild(btn);
      });
    }

    const toolList = [
      "All",
      "D5 Render",
      "3ds Max",
      "SketchUp Pro",
      "Lumion 12",
      "Photoshop",
      "Lightroom",
      "V-Ray Next"
    ];

    if (toolsWrap) {
      toolsWrap.innerHTML = "";
      toolList.forEach((toolName) => {
        const btn = el("button", {
          type: "button",
          class: `tool-pill${toolName === state.tool ? " is-active" : ""}`,
          text: toolName === "All" ? "All Engines" : toolName,
          onClick: () => {
            state.tool = toolName;
            qsa(".tool-pill", toolsWrap).forEach((b) => b.classList.remove("is-active"));
            btn.classList.add("is-active");
            renderArchive();
          }
        });
        toolsWrap.appendChild(btn);
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.search = e.target.value;
        renderArchive();
      });
    }

    viewButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.view = btn.dataset.view || "grid";
        viewButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
        renderArchive();
      });
    });

    renderArchive();
  }

  function renderArchive() {
    const grid = qs("#archiveGrid");
    const countLabel = qs("#archiveCountText");
    if (!grid) return;

    const list = getFilteredProjects();
    grid.classList.toggle("is-list", state.view === "list");
    grid.innerHTML = "";

    if (countLabel) {
      countLabel.textContent = `Showing ${list.length} of ${projects.length} visualizations`;
    }

    if (!list.length) {
      grid.appendChild(
        el("div", { class: "archive-empty" }, [
          el("p", { text: "No architectural projects match the selected filters." }),
          el("button", {
            type: "button",
            class: "bio-toggle-btn",
            text: "Reset Filters",
            onClick: () => {
              state.category = "All";
              state.tool = "All";
              state.search = "";
              const searchInput = qs("#archiveSearch");
              if (searchInput) searchInput.value = "";
              initArchiveControls();
            }
          })
        ])
      );
      return;
    }

    list.forEach((proj) => {
      const hasVideo = proj.videos && proj.videos.length > 0;
      const toolsText = getProjectNormalizedTools(proj).join(" · ") || "Architectural Render";

      const card = el(
        "button",
        {
          type: "button",
          class: "project-card",
          "aria-label": `Inspect ${proj.title}`,
          onClick: () => openProjectModal(proj)
        },
        [
          el("div", { class: "project-card__media" }, [
            el("img", {
              src: proj.cover,
              alt: proj.title,
              loading: "lazy",
              referrerpolicy: "no-referrer"
            }),
            el("div", { class: "project-card__badges" }, [
              el("span", {
                class: "badge-chip",
                text: `${proj.images.length} ${proj.images.length === 1 ? "Plate" : "Plates"}`
              }),
              hasVideo ? el("span", { class: "badge-chip badge-chip--film", text: "▶ Film" }) : null
            ])
          ]),
          el("div", { class: "project-card__body" }, [
            el("div", { class: "project-card__top" }, [
              el("span", { class: "project-card__title", text: proj.title }),
              el("span", { class: "project-card__year", text: proj.year })
            ]),
            el("div", {
              class: "project-card__meta",
              text: `${proj.category} · ${toolsText}`
            }),
            el("div", { class: "project-card__underline" })
          ])
        ]
      );

      grid.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     8. Interactive 01–05 Workflow List (Zenit Hover Swap)
     ------------------------------------------------------------------------ */

  function renderWorkflow() {
    const listEl = qs("#expertList");
    const headingWrap = qs("#expertHeadingWrap");
    const previewCard = qs("#expertPreviewCard");
    const previewImg = qs("#expertPreviewImg");
    const previewCaption = qs("#expertPreviewCaption");
    if (!listEl) return;

    listEl.innerHTML = "";

    function showPreview(step) {
      if (!previewCard || !previewImg || !previewCaption || !headingWrap) return;
      previewImg.src = step.previewImage;
      previewImg.alt = step.previewCaption;
      previewCaption.textContent = step.previewCaption;
      headingWrap.classList.add("is-hidden");
      previewCard.classList.add("is-visible");
    }

    function hidePreview() {
      if (!previewCard || !headingWrap) return;
      headingWrap.classList.remove("is-hidden");
      previewCard.classList.remove("is-visible");
    }

    workflowSteps.forEach((step) => {
      const row = el(
        "div",
        {
          class: "expert-row",
          tabindex: "0",
          onMouseenter: () => showPreview(step),
          onFocus: () => showPreview(step),
          onMouseleave: () => hidePreview(),
          onBlur: () => hidePreview()
        },
        [
          el("div", { class: "expert-row__num", text: step.num }),
          el("div", { class: "expert-row__body" }, [
            el("h3", { class: "expert-row__title", text: step.title }),
            el("p", { class: "expert-row__desc", text: step.summary }),
            el("span", { class: "expert-row__tools", text: step.tools })
          ]),
          el("span", { class: "expert-row__underline", "aria-hidden": "true" })
        ]
      );
      listEl.appendChild(row);
    });
  }

  /* ------------------------------------------------------------------------
     9. Case Study Modal & Fullscreen Lightbox
     ------------------------------------------------------------------------ */

  function openProjectModal(project, options = {}) {
    const modal = qs("#projectModal");
    const titleEl = qs("#modalTitle");
    const eyebrowEl = qs("#modalEyebrow");
    const descEl = qs("#modalDescription");
    const specsEl = qs("#modalSpecs");
    const videoWrap = qs("#modalVideoWrap");
    const galleryEl = qs("#modalGallery");
    const behanceLink = qs("#modalBehanceLink");
    if (!modal) return;

    state.activeProject = project;
    titleEl.textContent = project.title;
    eyebrowEl.textContent = `${project.category} · ${project.location} · ${project.published}`;
    descEl.textContent = project.description || "3D architectural visualization by Rajnish Rabha.";
    behanceLink.href = project.url;

    // Specs
    specsEl.innerHTML = "";
    const specRows = [
      ["Creative Fields", (project.fields || []).join(", ") || "Architecture"],
      ["Software & Engines", (project.tools || []).join(", ") || "3ds Max / D5 Render"],
      ["Published", project.published],
      ["Deliverables", `${project.images.length} High-Res Render Plates${project.videos.length ? " + 3D Walkthrough Video" : ""}`],
      ["Tags", (project.tags || []).slice(0, 6).join(", ") || "archviz, architecture, 3D"]
    ];
    specRows.forEach(([label, val]) => {
      specsEl.appendChild(
        el("div", { class: "spec-row" }, [
          el("div", { class: "spec-row__label", text: label }),
          el("div", { class: "spec-row__val", text: val })
        ])
      );
    });

    // Videos
    videoWrap.innerHTML = "";
    if (project.videos && project.videos.length > 0) {
      videoWrap.hidden = false;
      project.videos.forEach((vid) => {
        videoWrap.appendChild(
          el("div", { style: "margin-bottom: 12px;" }, [
            el("div", { class: "eyebrow", style: "margin-bottom: 10px;", text: vid.title }),
            el("div", { class: "video-frame-box" }, [
              el("iframe", {
                src: vid.embedUrl,
                title: vid.title,
                allow: "autoplay; fullscreen; picture-in-picture",
                allowfullscreen: "true",
                loading: "lazy"
              })
            ])
          ])
        );
      });
    } else {
      videoWrap.hidden = true;
    }

    // High-resolution Plates
    galleryEl.innerHTML = "";
    project.images.forEach((imgUrl, idx) => {
      const plate = el(
        "div",
        {
          class: "modal-plate",
          role: "button",
          tabindex: "0",
          "aria-label": `Zoom render plate ${idx + 1} of ${project.images.length}`,
          onClick: () => openLightbox(project.images, idx, project.title),
          onKeydown: (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openLightbox(project.images, idx, project.title);
            }
          }
        },
        [
          el("img", {
            src: imgUrl,
            alt: `${project.title} — Render Plate ${idx + 1}`,
            loading: idx === 0 ? "eager" : "lazy",
            referrerpolicy: "no-referrer"
          }),
          el("span", {
            class: "modal-plate__index",
            text: `${String(idx + 1).padStart(2, "0")} / ${String(project.images.length).padStart(2, "0")} · Click to Zoom`
          })
        ]
      );
      galleryEl.appendChild(plate);
    });

    modal.hidden = false;
    modal.scrollTop = 0;
    document.body.classList.add("modal-open");

    if (options.focusVideo && !videoWrap.hidden) {
      window.setTimeout(() => {
        videoWrap.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 160);
    }
  }

  function closeProjectModal() {
    const modal = qs("#projectModal");
    const videoWrap = qs("#modalVideoWrap");
    if (!modal) return;
    modal.hidden = true;
    if (videoWrap) videoWrap.innerHTML = "";
    document.body.classList.remove("modal-open");
  }

  function openLightbox(images, index, title) {
    const lb = qs("#lightbox");
    if (!lb) return;
    state.lightboxImages = images;
    state.lightboxIndex = index;
    state.lightboxTitle = title;
    updateLightbox();
    lb.hidden = false;
  }

  function updateLightbox() {
    const img = qs("#lightboxImg");
    const counter = qs("#lightboxCounter");
    const title = qs("#lightboxTitle");
    if (!img) return;
    img.src = state.lightboxImages[state.lightboxIndex];
    img.alt = `${state.lightboxTitle} plate ${state.lightboxIndex + 1}`;
    if (counter) {
      counter.textContent = `${state.lightboxIndex + 1} / ${state.lightboxImages.length}`;
    }
    if (title) title.textContent = state.lightboxTitle;
  }

  function closeLightbox() {
    const lb = qs("#lightbox");
    if (lb) lb.hidden = true;
  }

  function initModals() {
    const modal = qs("#projectModal");
    const modalClose = qs("#modalCloseBtn");
    if (modalClose) modalClose.addEventListener("click", closeProjectModal);
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeProjectModal();
      });
    }

    const lbClose = qs("#lightboxClose");
    const lbPrev = qs("#lightboxPrev");
    const lbNext = qs("#lightboxNext");
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) {
      lbPrev.addEventListener("click", () => {
        state.lightboxIndex =
          (state.lightboxIndex - 1 + state.lightboxImages.length) % state.lightboxImages.length;
        updateLightbox();
      });
    }
    if (lbNext) {
      lbNext.addEventListener("click", () => {
        state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxImages.length;
        updateLightbox();
      });
    }

    // Showcase quick open buttons
    qsa("[data-open-project]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.openProject;
        const found = projects.find((p) => p.id === id);
        if (found) openProjectModal(found);
      });
    });

    // Keyboard navigation
    document.addEventListener("keydown", (e) => {
      const lb = qs("#lightbox");
      const briefModal = qs("#briefModal");
      if (lb && !lb.hidden) {
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft" && lbPrev) lbPrev.click();
        if (e.key === "ArrowRight" && lbNext) lbNext.click();
        return;
      }
      if (modal && !modal.hidden && e.key === "Escape") {
        closeProjectModal();
      }
      if (briefModal && !briefModal.hidden && e.key === "Escape") {
        briefModal.hidden = true;
        document.body.classList.remove("modal-open");
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. Project Brief Composer Modal (Static-Safe Email Generator)
     ------------------------------------------------------------------------ */

  function initBriefModal() {
    const briefModal = qs("#briefModal");
    const openBtns = qsa("[data-open-brief]");
    const closeBtn = qs("#briefCloseBtn");
    const form = qs("#briefForm");
    const statusEl = qs("#briefStatus");
    if (!briefModal || !form) return;

    openBtns.forEach((b) =>
      b.addEventListener("click", () => {
        briefModal.hidden = false;
        document.body.classList.add("modal-open");
      })
    );

    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        briefModal.hidden = true;
        document.body.classList.remove("modal-open");
      });
    }

    briefModal.addEventListener("click", (e) => {
      if (e.target === briefModal) {
        briefModal.hidden = true;
        document.body.classList.remove("modal-open");
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = qs("#briefName").value.trim();
      const typology = qs("#briefTypology").value;
      const scope = qs("#briefScope").value;
      const notes = qs("#briefNotes").value.trim();

      const subject = encodeURIComponent(`3D Architectural Visualization Inquiry — ${typology}`);
      const body = encodeURIComponent(
        `Hello Rajnish,\n\nName / Studio: ${name}\nProject Typology: ${typology}\nDeliverables Needed: ${scope}\n\nProject Notes:\n${notes}\n`
      );

      window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
      if (statusEl) {
        statusEl.textContent = `Opening your email client addressed to ${profile.email}.`;
      }
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  document.addEventListener("DOMContentLoaded", () => {
    initNavbar();
    initHero();
    initScrollShowcase();
    initBioToggle();
    renderFeaturedStrip();
    renderWalkthroughFilms();
    initArchiveControls();
    renderWorkflow();
    initModals();
    initBriefModal();
  });
})();
