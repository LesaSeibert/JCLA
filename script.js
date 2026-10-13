(function () {
  document.documentElement.classList.add("js");
  document.getElementById("yr").textContent = new Date().getFullYear();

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

  // Active nav link while scrolling
  var links = {};
  document.querySelectorAll("nav.main a[href^='#']").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var a = links[en.target.id];
        if (a && en.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove("active"); });
          if (!a.classList.contains("nav-cta")) a.classList.add("active");
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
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
