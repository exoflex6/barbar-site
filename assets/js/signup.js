/*
 * /tournament/: the link to share for sign-ups. Sends people to the form of the event named in data-event once
 * sign-ups are open; before that it says when they open, and after the event starts that they are closed.
 */
(function () {
  "use strict";
  var B = window.Barbar, box = document.getElementById("signup"), id = document.body.getAttribute("data-event");
  var ev = B.getEvents().filter(function (e) { return e.id === id; })[0], last = null;
  function draw() {
    var state = !ev || !B.hasSignup(ev) ? "closed" : B.signupLocked(ev) ? "locked" : "open";
    if (state === last) return;
    last = state;
    if (state === "open") {
      box.innerHTML = '<p>Taking you to the sign-up form… If nothing happens, use the button.</p>' + B.signupButton(ev);
      location.replace(ev.signup.url);
      return;
    }
    box.innerHTML = state === "closed" ? "<p>Sign-ups are closed.</p>"
      : B.signupLines(ev).map(function (l) { return "<p>" + B.esc(l) + "</p>"; }).join("") + "<p>Keep this page open and it takes you to the form when sign-ups open.</p>" + B.signupButton(ev);
  }
  draw();
  setInterval(draw, 5000);
})();
