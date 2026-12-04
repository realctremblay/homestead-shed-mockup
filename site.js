(() => {
  "use strict";

  const LOGO_URL = "assets/homestead-logo.webp";

  const currentPage = window.location.pathname.split("/").pop() || "homesteadshed.html";

  const pages = {
    home: "homesteadshed.html",
    sheds: "sheds.html",
    structures: "structures.html",
    furniture: "furniture.html",
    moving: "shed-moving.html",
    services: "services.html",
    design: "design-your-shed.html",
    resources: "resources.html",
    about: "about.html",
    contact: "contact.html",
    quote: "quote.html"
  };

  const isActive = (...fileNames) =>
    fileNames.includes(currentPage) ? " active" : "";

  const headerMarkup = `
    <a class="skip-link" href="#main-content">Skip to main content</a>

    <div class="concept-bar py-2">
      <div class="container d-flex flex-wrap justify-content-center justify-content-lg-between gap-2">
        <span><strong>Concept mockup:</strong> sample inventory, pricing, hours, and testimonials are clearly labeled.</span>
        <span>Original Bootstrap redesign for review and refinement</span>
      </div>
    </div>

    <div class="utility-bar py-2">
      <div class="container d-flex flex-wrap justify-content-center justify-content-lg-between gap-2">
        <div class="d-flex flex-wrap justify-content-center gap-3">
          <a href="tel:4012283995">(401) 228-3995</a>
          <a href="contact.html">1560 Hartford Avenue, Johnston, RI</a>
        </div>
        <div class="d-flex gap-3">
          <a href="resources.html">Planning resources</a>
          <a href="contact.html">Visit the lot</a>
        </div>
      </div>
    </div>

    <header class="site-header sticky-top">
      <nav class="navbar navbar-expand-lg py-3" aria-label="Primary navigation">
        <div class="container">
          <a class="navbar-brand" href="${pages.home}" aria-label="Homestead Garden Sheds home">
            <img src="${LOGO_URL}" alt="Homestead Garden Sheds">
          </a>

          <button
            class="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#primaryNavigation"
            aria-controls="primaryNavigation"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span class="navbar-toggler-icon"></span>
          </button>

          <div class="collapse navbar-collapse" id="primaryNavigation">
            <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-1">
              <li class="nav-item">
                <a class="nav-link${isActive(pages.home)}" href="${pages.home}">Home</a>
              </li>

              <li class="nav-item dropdown mega-dropdown">
                <a
                  class="nav-link dropdown-toggle${isActive(pages.sheds, pages.structures, pages.furniture)}"
                  href="#"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Products
                </a>
                <div class="dropdown-menu mega-menu">
                  <div class="row g-3">
                    <div class="col-lg-3">
                      <div class="mega-menu-intro mega-menu-visual mega-menu-products">
                        <p class="eyebrow mb-2">Explore products</p>
                        <h2 class="h5 mb-2">Start with how you want to use the space.</h2>
                        <p class="small text-muted-custom mb-3">
                          Compare storage, gathering, parking, play, and outdoor-living options.
                        </p>
                        <a class="link-arrow" href="${pages.quote}">Plan a project</a>
                      </div>
                    </div>

                    <div class="col-sm-6 col-lg-3">
                      <p class="mega-menu-heading">Sheds</p>
                      <div class="mega-menu-list">
                        <a class="mega-link" href="${pages.sheds}">
                          <span class="mega-link-title">All shed styles</span>
                          <span class="mega-link-copy">Storage, workshops, studios, and hobby spaces</span>
                        </a>
                        <a class="mega-link" href="${pages.sheds}#styles">
                          <span class="mega-link-title">Compare profiles</span>
                          <span class="mega-link-copy">Gable, barn, Quaker, and studio concepts</span>
                        </a>
                        <a class="mega-link" href="${pages.sheds}#sample-inventory">
                          <span class="mega-link-title">Sample inventory</span>
                          <span class="mega-link-copy">Example in-stock browsing experience</span>
                        </a>
                      </div>
                    </div>

                    <div class="col-sm-6 col-lg-3">
                      <p class="mega-menu-heading">Outdoor structures</p>
                      <div class="mega-menu-list">
                        <a class="mega-link" href="${pages.structures}#gazebos">
                          <span class="mega-link-title">Gazebos</span>
                          <span class="mega-link-copy">Shaded spaces for relaxing and gathering</span>
                        </a>
                        <a class="mega-link" href="${pages.structures}#garages">
                          <span class="mega-link-title">Garages</span>
                          <span class="mega-link-copy">Protected parking and organized storage</span>
                        </a>
                        <a class="mega-link" href="${pages.structures}#pavilions">
                          <span class="mega-link-title">Pavilions and pool houses</span>
                          <span class="mega-link-copy">Larger entertaining and poolside zones</span>
                        </a>
                        <a class="mega-link" href="${pages.structures}#playsets">
                          <span class="mega-link-title">Playsets</span>
                          <span class="mega-link-copy">Dedicated spaces for active backyards</span>
                        </a>
                      </div>
                    </div>

                    <div class="col-sm-6 col-lg-3">
                      <p class="mega-menu-heading">Outdoor living</p>
                      <div class="mega-menu-list">
                        <a class="mega-link" href="${pages.furniture}">
                          <span class="mega-link-title">Outdoor furniture</span>
                          <span class="mega-link-copy">Seating, dining, swings, and gathering pieces</span>
                        </a>
                        <a class="mega-link" href="${pages.resources}">
                          <span class="mega-link-title">Planning resources</span>
                          <span class="mega-link-copy">Sizing, access, site, and quote preparation</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </li>

              <li class="nav-item dropdown mega-dropdown">
                <a
                  class="nav-link dropdown-toggle${isActive(pages.moving, pages.services, pages.design)}"
                  href="#"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Services
                </a>
                <div class="dropdown-menu mega-menu">
                  <div class="row g-3">
                    <div class="col-lg-3">
                      <div class="mega-menu-intro mega-menu-visual mega-menu-services">
                        <p class="eyebrow mb-2">Project support</p>
                        <h2 class="h5 mb-2">Plan the property along with the product.</h2>
                        <p class="small text-muted-custom mb-3">
                          Surface access, placement, preparation, and relocation questions early.
                        </p>
                        <a class="link-arrow" href="${pages.contact}">Talk with Homestead</a>
                      </div>
                    </div>

                    <div class="col-sm-6 col-lg-3">
                      <p class="mega-menu-heading">Move a structure</p>
                      <div class="mega-menu-list">
                        <a class="mega-link" href="${pages.moving}">
                          <span class="mega-link-title">Shed moving</span>
                          <span class="mega-link-copy">Relocations within a yard or between properties</span>
                        </a>
                        <a class="mega-link" href="${pages.moving}#main-content">
                          <span class="mega-link-title">Moving checklist</span>
                          <span class="mega-link-copy">Dimensions, photos, access, and site details</span>
                        </a>
                      </div>
                    </div>

                    <div class="col-sm-6 col-lg-3">
                      <p class="mega-menu-heading">Prepare the property</p>
                      <div class="mega-menu-list">
                        <a class="mega-link" href="${pages.services}">
                          <span class="mega-link-title">Delivery and site planning</span>
                          <span class="mega-link-copy">Access, placement, base readiness, and coordination</span>
                        </a>
                        <a class="mega-link" href="${pages.resources}#faq">
                          <span class="mega-link-title">Project FAQ</span>
                          <span class="mega-link-copy">Common sizing, permit, and delivery questions</span>
                        </a>
                      </div>
                    </div>

                    <div class="col-lg-3">
                      <a class="mega-menu-action mega-menu-design" href="${pages.design}">
                        <span>
                          <span class="sample-badge mb-2">Interactive sample</span>
                          <span class="mega-link-title">Design your own shed with our interactive tool</span>
                          <span class="mega-link-copy">Choose a profile, size, siding, roof, doors, windows, and upgrades.</span>
                        </span>
                        <span aria-hidden="true">→</span>
                      </a>
                    </div>
                  </div>
                </div>
              </li>

              <li class="nav-item">
                <a class="nav-link${isActive(pages.resources)}" href="${pages.resources}">Resources</a>
              </li>
              <li class="nav-item">
                <a class="nav-link${isActive(pages.about)}" href="${pages.about}">About</a>
              </li>
              <li class="nav-item">
                <a class="nav-link${isActive(pages.contact)}" href="${pages.contact}">Contact</a>
              </li>
            </ul>

            <a class="btn btn-primary ms-lg-3 mt-3 mt-lg-0" href="${pages.quote}">Request a quote</a>
          </div>
        </div>
      </nav>
    </header>
  `;

  const footerMarkup = `
    <footer class="site-footer">
      <div class="container py-5">
        <div class="row g-4">
          <div class="col-lg-4">
            <img class="footer-logo mb-3" src="${LOGO_URL}" alt="Homestead Garden Sheds">
            <p class="text-muted-custom mb-2">
              Locally owned and operated, offering American-made outdoor structures,
              furniture, and shed-moving expertise.
            </p>
            <p class="mb-0">
              <a class="footer-link" href="tel:4012283995">(401) 228-3995</a><br>
              <a class="footer-link" href="${pages.contact}">1560 Hartford Avenue, Johnston, RI 02919</a>
            </p>
          </div>

          <div class="col-6 col-lg-2 offset-lg-1">
            <h2 class="footer-title">Products</h2>
            <ul class="list-unstyled d-grid gap-2">
              <li><a class="footer-link" href="${pages.sheds}">Sheds</a></li>
              <li><a class="footer-link" href="${pages.structures}">Gazebos</a></li>
              <li><a class="footer-link" href="${pages.structures}#garages">Garages</a></li>
              <li><a class="footer-link" href="${pages.furniture}">Furniture</a></li>
              <li><a class="footer-link" href="${pages.structures}#playsets">Playsets</a></li>
            </ul>
          </div>

          <div class="col-6 col-lg-2">
            <h2 class="footer-title">Plan</h2>
            <ul class="list-unstyled d-grid gap-2">
              <li><a class="footer-link" href="${pages.quote}">Request a quote</a></li>
              <li><a class="footer-link" href="${pages.design}">Design your own shed with our interactive tool</a></li>
              <li><a class="footer-link" href="${pages.resources}">Buying guide</a></li>
              <li><a class="footer-link" href="${pages.resources}#faq">FAQ</a></li>
              <li><a class="footer-link" href="${pages.moving}">Move a shed</a></li>
              <li><a class="footer-link" href="${pages.services}">Site planning</a></li>
            </ul>
          </div>

          <div class="col-12 col-lg-3">
            <h2 class="footer-title">Start a conversation</h2>
            <p class="text-muted-custom">
              Tell us what you want to build, where it is going, and how you plan to use it.
            </p>
            <a class="btn btn-outline-primary" href="${pages.quote}">Plan my project</a>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="container py-3 d-flex flex-wrap justify-content-between gap-2">
          <span>© <span data-current-year></span> Homestead Garden Sheds concept mockup.</span>
          <span>Not a live commerce or quote-submission website.</span>
        </div>
      </div>
    </footer>

    <div class="sticky-quote d-lg-none">
      <a class="btn btn-primary" href="${pages.quote}">Request a quote</a>
    </div>
  `;

  const headerTarget = document.querySelector("[data-site-header]");
  const footerTarget = document.querySelector("[data-site-footer]");

  if (headerTarget) {
    headerTarget.innerHTML = headerMarkup;
  }

  if (footerTarget) {
    footerTarget.innerHTML = footerMarkup;
  }

  document.querySelectorAll("[data-current-year]").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });

  const quoteForm = document.querySelector("[data-quote-form]");
  const quoteResult = document.querySelector("[data-quote-result]");

  if (quoteForm && quoteResult) {
    quoteForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const formData = new FormData(quoteForm);
      const firstName = String(formData.get("firstName") || "there").trim();
      const projectType = String(formData.get("projectType") || "outdoor project").trim();

      quoteResult.hidden = false;
      quoteResult.innerHTML = `
        <strong>Demo complete, ${firstName}.</strong>
        This mockup would send your ${projectType.toLowerCase()} request to the Homestead team.
        No information was transmitted or saved.
      `;
      quoteResult.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

})();
