(() => {
  "use strict";

  // 1. Mobile Navigation Drawer
  const menuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link, .drawer-ctas a");

  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener("click", () => {
      const expanded = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!expanded));
      mobileDrawer.hidden = expanded;
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => {
        menuBtn.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      });
    });
  }

  // 2. Real Before / After Comparison Slider + Category Tabs (All photos from doubleaprodetailing.com)
  const COMPARE_SETS = {
    waterspot: {
      label: "Water Spot Removal",
      before: "https://framerusercontent.com/images/HbCLO3Z6GPnSWhS1K94xESw.png?width=1212&height=1080",
      after: "https://framerusercontent.com/images/jp5LaGdBNR1lIsc7Uy4sgpljkQ.png?width=1221&height=1080"
    },
    headlight: {
      label: "Headlight Restoration",
      before: "https://framerusercontent.com/images/tTBlPrYJHRcx45LltfUatusHD38.jpg?width=2160&height=2880",
      after: "https://framerusercontent.com/images/YILSYvg1mbNlg8MtP3BHU9mylfk.jpg?width=2160&height=2362"
    },
    trim: {
      label: "Trim Restoration",
      before: "https://framerusercontent.com/images/udXixgdMtZeKnRzLIhD2XLUKsw.png?width=875&height=1080",
      after: "https://framerusercontent.com/images/eKvyN2yOauzfDjR0AqBMnAvbs.png?width=876&height=1080"
    },
    pethair: {
      label: "Pet Hair Removal",
      before: "https://framerusercontent.com/images/pPZdOMhABVJ2LbJuTkQmn57ac0k.png?width=1572&height=1080",
      after: "https://framerusercontent.com/images/JVmZHVSvberPUHBdeujh8RQCdEA.png?width=1589&height=1080"
    },
    sap: {
      label: "Tree Sap Removal",
      before: "https://framerusercontent.com/images/kStMQWH8VnQwxpXi0BkXBtZ079g.png?width=1014&height=1080",
      after: "https://framerusercontent.com/images/2FjjVIbHIC84THBWDxKBLdr3WBY.png?width=1021&height=1080"
    }
  };

  const stage = document.getElementById("compare-stage");
  const beforeLayer = document.getElementById("compare-before");
  const beforeImg = document.getElementById("compare-before-img");
  const afterImg = document.getElementById("compare-after-img");
  const compareHint = document.getElementById("compare-hint");
  const divider = document.getElementById("compare-divider");
  const handle = document.getElementById("compare-handle");
  const rangeInput = document.getElementById("compare-range");

  function setComparePercent(pct) {
    const clamped = Math.max(5, Math.min(95, pct));
    if (beforeLayer) {
      beforeLayer.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    }
    if (divider) {
      divider.style.left = `${clamped}%`;
    }
    if (handle) {
      handle.setAttribute("aria-valuenow", String(Math.round(clamped)));
    }
    if (rangeInput) {
      rangeInput.value = String(Math.round(clamped));
    }
  }

  document.querySelectorAll(".compare-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.compare;
      const data = COMPARE_SETS[key];
      if (!data) return;

      document.querySelectorAll(".compare-tab").forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      if (beforeImg) beforeImg.src = data.before;
      if (afterImg) afterImg.src = data.after;
      if (compareHint) {
        compareHint.textContent = `Real client result: ${data.label} • Drag slider to compare`;
      }
      setComparePercent(50);
    });
  });

  if (stage && rangeInput) {
    rangeInput.addEventListener("input", (e) => {
      setComparePercent(Number(e.target.value));
    });

    const updateFromPointer = (clientX) => {
      const rect = stage.getBoundingClientRect();
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setComparePercent(pct);
    };

    let dragging = false;
    stage.addEventListener("pointerdown", (e) => {
      dragging = true;
      updateFromPointer(e.clientX);
    });
    window.addEventListener("pointermove", (e) => {
      if (dragging) updateFromPointer(e.clientX);
    });
    window.addEventListener("pointerup", () => {
      dragging = false;
    });
  }

  // 3. Vehicle Size Toggle + Category Filter + All 6 Packages & 7 Add-Ons Estimator
  const toggleBtns = document.querySelectorAll(".toggle-btn");
  const filterBtns = document.querySelectorAll(".pkg-filter-btn");
  const pkgCards = document.querySelectorAll(".pkg-card");
  const vehicleReadout = document.getElementById("vehicle-readout");
  const pkgPrices = document.querySelectorAll(".pkg-price");
  const pkgTimes = document.querySelectorAll(".pkg-time");
  const addonChips = document.querySelectorAll(".addon-chip");
  const addonsCountEl = document.getElementById("addons-count");
  const selectPkgBtns = document.querySelectorAll(".select-pkg-btn");

  const vehicleSelect = document.getElementById("q-vehicle");
  const packageSelect = document.getElementById("q-package");
  const notesField = document.getElementById("q-notes");
  const estPriceEl = document.getElementById("est-price");
  const smsQuoteLink = document.getElementById("sms-quote-link");

  let activeVehicle = "sedan";
  const selectedAddons = new Map();

  const BASE_PRICE = {
    "Standard Detail": { "Sedan / Coupe": 85, "SUV / Truck": 95, "Other Larger": null },
    "Clay & Seal": { "Sedan / Coupe": 180, "SUV / Truck": 180, "Other Larger": null },
    "Interior Reset": { "Sedan / Coupe": 250, "SUV / Truck": 250, "Other Larger": null },
    "Full Detail": { "Sedan / Coupe": 400, "SUV / Truck": 400, "Other Larger": null },
    "Paint Correction": { "Sedan / Coupe": 350, "SUV / Truck": null, "Other Larger": null },
    "Ceramic Coat": { "Sedan / Coupe": 750, "SUV / Truck": null, "Other Larger": null }
  };

  function updateEstimate() {
    if (!vehicleSelect || !packageSelect || !estPriceEl) return;

    const vLabel = vehicleSelect.value;
    const pLabel = packageSelect.value;
    const base = BASE_PRICE[pLabel]?.[vLabel] ?? null;

    let addonTotal = 0;
    selectedAddons.forEach((price) => {
      addonTotal += price;
    });

    if (base === null) {
      estPriceEl.textContent = addonTotal > 0 ? `By Quote (+$${addonTotal}+ add-ons)` : "By Quote";
    } else {
      const hasRange = pLabel === "Full Detail" || pLabel === "Paint Correction" || pLabel === "Ceramic Coat" || (pLabel === "Interior Reset" && vLabel === "SUV / Truck") || addonTotal > 0;
      const prefix = hasRange ? "From " : "";
      estPriceEl.textContent = `${prefix}$${base + addonTotal}`;
    }

    if (smsQuoteLink) {
      const name = document.getElementById("q-name")?.value.trim() || "Client";
      const car = document.getElementById("q-car")?.value.trim() || vLabel;
      const area = document.getElementById("q-area")?.value.trim() || "LA / IE";
      const addonList = Array.from(selectedAddons.keys()).join(", ") || "None";
      const msg = `Hi Double A Pro Detailing! I'd like a quote for ${pLabel} (${vLabel} - ${car}) in ${area}. Add-ons: ${addonList}. Name: ${name}`;
      smsQuoteLink.href = `sms:+12132841985?body=${encodeURIComponent(msg)}`;
    }
  }

  toggleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      activeVehicle = btn.dataset.vehicle || "sedan";

      pkgPrices.forEach((el) => {
        const val = el.dataset[activeVehicle];
        if (val) el.textContent = val;
      });

      pkgTimes.forEach((el) => {
        const val = el.dataset[activeVehicle];
        if (val) el.textContent = val;
      });

      if (vehicleSelect) {
        if (activeVehicle === "sedan") vehicleSelect.value = "Sedan / Coupe";
        if (activeVehicle === "suv") vehicleSelect.value = "SUV / Truck";
        if (activeVehicle === "large") vehicleSelect.value = "Other Larger";
        if (vehicleReadout) vehicleReadout.textContent = vehicleSelect.value;
        updateEstimate();
      }
    });
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.filter || "all";
      filterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      pkgCards.forEach((card) => {
        card.hidden = cat !== "all" && card.dataset.cat !== cat;
      });
    });
  });

  addonChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const label = chip.dataset.addon || "";
      const price = Number(chip.dataset.price || 0);
      if (chip.classList.contains("selected")) {
        chip.classList.remove("selected");
        selectedAddons.delete(label);
      } else {
        chip.classList.add("selected");
        selectedAddons.set(label, price);
      }

      if (addonsCountEl) {
        addonsCountEl.textContent = `${selectedAddons.size} selected`;
      }
      if (notesField) {
        notesField.value = selectedAddons.size > 0
          ? `Add-ons: ${Array.from(selectedAddons.keys()).join(", ")}`
          : "";
      }
      updateEstimate();
    });
  });

  selectPkgBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const pkgName = btn.dataset.pkgName;
      pkgCards.forEach((c) => c.classList.remove("is-selected"));
      btn.closest(".pkg-card")?.classList.add("is-selected");
      if (packageSelect && pkgName) {
        packageSelect.value = pkgName;
        updateEstimate();
      }
      document.getElementById("quote")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll(".service-card").forEach((card) => {
    card.addEventListener("click", () => {
      const pkgName = card.dataset.jumpPackage;
      if (packageSelect && pkgName) {
        packageSelect.value = pkgName;
        updateEstimate();
      }
      document.getElementById("pricing-packages")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  [vehicleSelect, packageSelect, document.getElementById("q-name"), document.getElementById("q-car"), document.getElementById("q-area")].forEach((el) => {
    el?.addEventListener("change", updateEstimate);
    el?.addEventListener("input", updateEstimate);
  });

  // 4. Real Verified Customer Reviews Carousel (From doubleaprodetailing.com)
  const REVIEWS = [
    {
      text: "“I LOVE! Left my cars squeaky clean and were very helpful with questions I had about their services, will most definitely be booking with them again!”",
      name: "Rubi Torres",
      avatar: "https://framerusercontent.com/images/svDcnAeAF7MLnx46dIjWk31q6w.png?width=72&height=72"
    },
    {
      text: "“Great experience with Double A! With kids, the car tends to get messier than usual, but they always come through. I trust them to clean my wife’s car every time, and they consistently deliver great results.”",
      name: "Jaime Barrueta",
      avatar: "https://framerusercontent.com/images/pat7cWOcAd6SR7tNYwi9GTI1h8s.png?width=72&height=72"
    },
    {
      text: "“Alex and Anthony did an amazing job on my 2 vehicles. Got them looking new for a great price!”",
      name: "Alijah Lucero",
      avatar: "https://framerusercontent.com/images/iN2RBs3KOx5gOGEFWe25GicsIM.png?width=72&height=72"
    },
    {
      text: "“Anthony detailed my car yesterday. I loved everything from the attitude from this young man to the detail to the cleaning. I had a nasty exterior and he made it shine like new!”",
      name: "Bryan Ramirez",
      avatar: "https://framerusercontent.com/images/NL17C9gcLyiIaOE8rd8pexIAjDg.png?width=72&height=72"
    },
    {
      text: "“That was an amazing experience! The people were great, and they totally nailed the job. I tried to clean it myself before booking, but I couldn't get the sand and stain out. Double A came and removed all the stains and smells.”",
      name: "Emir Chavarin",
      avatar: "https://framerusercontent.com/images/vgudp2ZLxMzdMuvZ7ZDrMGV3SNw.png?width=72&height=72"
    },
    {
      text: "“This van was badly in need of a detailing. Amazing job on doing ceramic coating and cleaning the inside. Would recommend using them.”",
      name: "Michael",
      avatar: "https://framerusercontent.com/images/svDcnAeAF7MLnx46dIjWk31q6w.png?width=72&height=72"
    }
  ];

  let reviewIdx = 0;
  const tText = document.getElementById("testimonial-text");
  const tName = document.getElementById("author-name");
  const tAvatarImg = document.getElementById("author-avatar-img");
  const reviewCounter = document.getElementById("review-counter");

  function renderReview(idx) {
    const item = REVIEWS[idx];
    if (!item) return;
    if (tText) tText.textContent = item.text;
    if (tName) tName.textContent = item.name;
    if (tAvatarImg) {
      tAvatarImg.src = item.avatar;
      tAvatarImg.alt = item.name;
    }
    if (reviewCounter) {
      reviewCounter.textContent = `${idx + 1} / ${REVIEWS.length}`;
    }
  }

  document.getElementById("prev-review")?.addEventListener("click", () => {
    reviewIdx = (reviewIdx - 1 + REVIEWS.length) % REVIEWS.length;
    renderReview(reviewIdx);
  });

  document.getElementById("next-review")?.addEventListener("click", () => {
    reviewIdx = (reviewIdx + 1) % REVIEWS.length;
    renderReview(reviewIdx);
  });

  // 5. FAQ Accordion
  const faqTriggers = document.querySelectorAll(".faq-trigger");
  faqTriggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".faq-trigger")?.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  // 6. Gallery Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  document.querySelectorAll(".work-card").forEach((card) => {
    card.addEventListener("click", () => {
      if (!lightbox || !lightboxImg || !lightboxCaption) return;
      lightboxImg.src = card.dataset.img || "";
      lightboxCaption.textContent = card.dataset.caption || "";
      lightbox.hidden = false;
    });
  });

  lightboxClose?.addEventListener("click", () => {
    if (lightbox) lightbox.hidden = true;
  });

  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.hidden = true;
  });

  // 7. Quote Form Submission Handler
  const quoteForm = document.getElementById("quote-form");
  const quoteFeedback = document.getElementById("quote-feedback");

  quoteForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("q-name")?.value.trim() || "";
    const phone = document.getElementById("q-phone")?.value.trim() || "";
    const vehicle = vehicleSelect?.value || "Sedan / Coupe";
    const pkg = packageSelect?.value || "Full Detail";
    const car = document.getElementById("q-car")?.value.trim() || "Vehicle";
    const area = document.getElementById("q-area")?.value.trim() || "LA County / IE";
    const notes = notesField?.value.trim() || "None";

    if (!name || !phone) {
      if (quoteFeedback) {
        quoteFeedback.hidden = false;
        quoteFeedback.style.background = "rgba(239, 68, 68, 0.14)";
        quoteFeedback.style.borderColor = "rgba(239, 68, 68, 0.45)";
        quoteFeedback.style.color = "#fecaca";
        quoteFeedback.textContent = "Please enter your name and phone number so Alex & Anthony can confirm your appointment.";
      }
      return;
    }

    const subject = encodeURIComponent(`Quote Request: ${pkg} (${car})`);
    const body = encodeURIComponent(
      `Name: ${name}\nPhone: ${phone}\nVehicle Type: ${vehicle}\nVehicle: ${car}\nPackage: ${pkg}\nArea: ${area}\nEstimated Total: ${estPriceEl?.textContent || "By Quote"}\nNotes: ${notes}`
    );

    if (quoteFeedback) {
      quoteFeedback.hidden = false;
      quoteFeedback.style.background = "rgba(34, 197, 94, 0.12)";
      quoteFeedback.style.borderColor = "rgba(34, 197, 94, 0.35)";
      quoteFeedback.style.color = "#bbf7d0";
      quoteFeedback.innerHTML = `Quote ready for <strong>${name}</strong> (${pkg} &bull; ${estPriceEl?.textContent}). Tap <strong>TEXT QUOTE</strong> or <a href="mailto:doubleaprodetailing@gmail.com?subject=${subject}&body=${body}" style="text-decoration:underline;color:#fff;">send via email</a>, or <a href="https://app.squareup.com/appointments/book/giwtk000sdn6on/LDHVDB51Z57Q7/start" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;color:#fff;">book on Square</a>.`;
    }
  });

  updateEstimate();
})();
