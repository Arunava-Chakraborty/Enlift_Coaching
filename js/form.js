(function () {
  "use strict";
  var form = document.getElementById("enquiry-form");
  if (!form) return;
  var status = document.getElementById("form-status");
  var submitBtn = document.getElementById("form-submit");
  var success = document.getElementById("form-success");
  var cfg = window.ENLIFT_FORM || {};

  document.querySelectorAll('a[href="#enquiry"]').forEach(function (a) {
    a.addEventListener("click", function () {
      setTimeout(function () { var f = document.getElementById("f-name"); if (f) f.focus({ preventScroll: true }); }, 500);
    });
  });

  function setError(msg) { status.textContent = msg; status.className = "form-status error"; }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.textContent = ""; status.className = "form-status";
    var data = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim(),
      interest: form.elements.interest.value,
      message: form.elements.message.value.trim()
    };
    form.querySelectorAll(".invalid").forEach(function (el) { el.classList.remove("invalid"); el.removeAttribute("aria-invalid"); });

    var bad = [];
    if (data.name.length < 2) bad.push("name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) bad.push("email");
    if (!/^\+?[\d\s-]{8,16}$/.test(data.phone)) bad.push("phone");
    if (bad.length) {
      bad.forEach(function (n) { form.elements[n].classList.add("invalid"); form.elements[n].setAttribute("aria-invalid", "true"); });
      form.elements[bad[0]].focus();
      return setError("Please enter a valid " + bad.join(", ") + ".");
    }
    if (!cfg.formAction || cfg.formAction.indexOf("YOUR_FORM_ID") !== -1) {
      return setError("The form is not connected yet. Add your Google Form details in js/config.js.");
    }

    var body = new FormData();
    Object.keys(cfg.fields).forEach(function (k) { if (data[k]) body.append(cfg.fields[k], data[k]); });

    submitBtn.disabled = true; submitBtn.textContent = "Sending...";
    // Google Forms does not return a readable response (no-cors); success is assumed once the request is sent.
    fetch(cfg.formAction, { method: "POST", mode: "no-cors", body: body })
      .then(function () { form.reset(); form.hidden = true; success.hidden = false; success.focus(); })
      .catch(function () { setError("Could not send. Please check your internet connection and try again."); })
      .finally(function () { submitBtn.disabled = false; submitBtn.textContent = "Request a call back"; });
  });

  document.getElementById("form-again").addEventListener("click", function () {
    success.hidden = true; form.hidden = false;
  });
})();
