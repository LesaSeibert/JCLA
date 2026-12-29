(function () {
  // Paste your Formspree form address here, for example "https://formspree.io/f/abcdwxyz".
  // Both the consultation form and the guide form post to it. Leave it empty to use the fallbacks.
  var FORMSPREE_URL = "";
  document.documentElement.classList.add("js");
  var yr = document.getElementById("yr"); if (yr) yr.textContent = new Date().getFullYear();

  // Mobile menu
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav-main");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
  }
  btn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.tagName === "A") setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  // Reveal on scroll
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Services dropdown toggle for keyboard and touch
  document.querySelectorAll(".has-sub").forEach(function (g) {
    var b = g.querySelector(".sub-toggle");
    b.addEventListener("click", function () {
      var o = g.classList.toggle("open");
      b.setAttribute("aria-expanded", String(o));
    });
  });

  // Header turns solid after the hero
  var header = document.querySelector("header.site");
  function onScroll() { header.classList.toggle("solid", window.scrollY > 40); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Hero video. Falls back to the animated poster if no video file is present or motion is reduced.
  var vid = document.querySelector(".hero-video");
  if (vid) {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var sources = vid.querySelectorAll("source");
    var last = sources[sources.length - 1];
    if (reduce) { vid.pause(); vid.removeAttribute("autoplay"); }
    if (last) last.addEventListener("error", function () { vid.style.display = "none"; });
    vid.addEventListener("error", function () { vid.style.display = "none"; });
  }

  // Copy buttons
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var el = document.getElementById(b.dataset.copy);
      var text = el.innerText.replace(/\n/g, ", ");
      var label = b.textContent;
      function reset() { setTimeout(function () { b.textContent = label; }, 1600); }
      function done() { b.textContent = "Copied"; reset(); }
      function fallback() {
        var r = document.createRange(); r.selectNodeContents(el);
        var s = getSelection(); s.removeAllRanges(); s.addRange(r);
        b.textContent = "Selected"; reset();
      }
      try { navigator.clipboard.writeText(text).then(done, fallback); } catch (e) { fallback(); }
    });
  });

  // Guide download. The form must be completed before the PDF link is revealed.
  // Requests are recorded when FORMSPREE_URL (top of this file) is set.
  var GUIDE_ENDPOINT = FORMSPREE_URL;
  var gform = document.getElementById("guide-form");
  if (gform) {
    var gstatus = document.getElementById("guide-status");
    var gdone = document.getElementById("guide-done");
    var req = gform.querySelectorAll("[required]");
    function gsay(m) { gstatus.hidden = false; gstatus.textContent = m; }
    function reveal() {
      gform.hidden = true; gdone.hidden = false;
      var link = document.getElementById("guide-link");
      link.focus();
    }
    gform.addEventListener("submit", function (e) {
      e.preventDefault();
      var first = null;
      req.forEach(function (f) {
        var ok = f.value.trim() !== "" && f.validity.valid;
        f.setAttribute("aria-invalid", String(!ok));
        if (!ok && !first) first = f;
      });
      if (first) { gsay("Please complete the highlighted fields to download your guide."); first.focus(); return; }
      if (gform.elements["_gotcha"].value) return;
      var data = { _subject: "JCLA Ventures " + gform.dataset.guide + " guide request", form_type: "guide", guide: gform.dataset.guide };
      Array.prototype.forEach.call(gform.elements, function (f) { if (f.name && f.name !== "_gotcha") data[f.name] = f.value.trim(); });
      if (!GUIDE_ENDPOINT) { reveal(); return; }
      gsay("Preparing your guide...");
      fetch(GUIDE_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error("bad status"); reveal(); })
        .catch(function () { gsay("Something went wrong. Please try again, or email lesa@jclaventures.com and we will send the guide directly."); });
    });
  }

  // Consultation form. Opens a prefilled email to Lesa so it works on any static host.
  // With FORMSPREE_URL set, the form posts there. Otherwise it opens a prefilled email.
  var FORM_ENDPOINT = FORMSPREE_URL;
  var TO = "lesa@jclaventures.com";
  var form = document.getElementById("consult-form");
  if (!form) return;
  var status = document.getElementById("form-status");
  var name = document.getElementById("f-name");
  var email = document.getElementById("f-email");

  function say(msg) { status.hidden = false; status.textContent = msg; }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var okName = name.value.trim() !== "";
    var okEmail = email.value.trim() !== "" && email.validity.valid;
    name.setAttribute("aria-invalid", String(!okName));
    email.setAttribute("aria-invalid", String(!okEmail));
    if (!okName || !okEmail) {
      say("Please add your name and a valid email address so Lesa can reply.");
      (okName ? email : name).focus();
      return;
    }
    var data = {
      _subject: "JCLA Ventures consultation request",
      form_type: "consultation",
      name: name.value.trim(),
      company: document.getElementById("f-company").value.trim(),
      email: email.value.trim(),
      phone: document.getElementById("f-phone").value.trim(),
      interest: document.getElementById("f-interest").value,
      message: document.getElementById("f-msg").value.trim()
    };

    if (FORM_ENDPOINT) {
      say("Sending...");
      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      }).then(function (r) {
        if (!r.ok) throw new Error("bad status");
        form.reset();
        status.hidden = true;
        form.hidden = true;
        var thanks = document.getElementById("consult-thanks");
        thanks.hidden = false;
        thanks.classList.add("in");
        thanks.focus({ preventScroll: true });
        thanks.scrollIntoView({ block: "center" });
      }).catch(function () {
        say("Something went wrong. Please email " + TO + " or call 502.821.2853.");
      });
      return;
    }

    var body = [
      "Name: " + data.name,
      "Company: " + data.company,
      "Email: " + data.email,
      "Phone: " + data.phone,
      "Interested in: " + data.interest,
      "",
      data.message
    ].join("\n");
    window.location.href = "mailto:" + TO +
      "?subject=" + encodeURIComponent("Consultation request: " + data.interest) +
      "&body=" + encodeURIComponent(body);
    say("Your email app should open with your request ready to send. If it does not, email " + TO + " or call 502.821.2853.");
  });
})();
