(function () {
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

  // Consultation form. Opens a prefilled email to Lesa so it works on any static host.
  // To post to a form service instead (Formspree, Netlify Forms), set FORM_ENDPOINT.
  var FORM_ENDPOINT = "";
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
        say("Thank you. Lesa will be in touch soon.");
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
