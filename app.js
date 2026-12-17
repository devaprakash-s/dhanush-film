/* The one-link watch page: the film starts the moment the page opens (with sound if the browser allows, else muted).
   One tap gives sound from the beginning and asks for fullscreen. Nothing is loaded from elsewhere, nothing is tracked. */
(function () {
  "use strict";
  var body = document.body;
  var film = document.getElementById("film");
  var stage = document.getElementById("stage");
  var sound = document.getElementById("sound");
  var replay = document.getElementById("replay");
  var ask = document.getElementById("ask");
  var bar = document.getElementById("bar");
  var fill = document.getElementById("fill");
  var barTimer = null;

  function buttons() {
    var s = body.dataset.state;
    sound.hidden = !((s === "playing" && film.muted) || s === "stalled");
    sound.textContent = s === "stalled" ? "Tap to play" : "Tap for sound";
    replay.hidden = s !== "ended";
    ask.hidden = s !== "ended";
  }
  function setState(s) { body.dataset.state = s; buttons(); }
  function play(onFail) {
    var p = film.play();
    if (p && p.then) { p.then(function () { setState("playing"); }, onFail); } else { setState("playing"); }
  }
  function fullscreen() {
    try {
      if (stage.requestFullscreen) {
        var r = stage.requestFullscreen();
        if (r && r.catch) { r.catch(function () {}); }
      } else if (film.webkitEnterFullscreen) {
        film.webkitEnterFullscreen();
      }
    } catch (e) { /* fullscreen is a courtesy, never a blocker */ }
  }
  function showBar() {
    body.dataset.bar = "1";
    body.dataset.idle = "0";
    clearTimeout(barTimer);
    barTimer = setTimeout(function () { body.dataset.bar = "0"; body.dataset.idle = "1"; }, 2500);
  }
  function fromStart() {
    film.currentTime = 0;
    film.muted = false;
    fullscreen();
    play(function () { setState("stalled"); });
    setState("playing");
  }
  function autostart() {
    film.muted = false;
    play(function () {
      film.muted = true;
      play(function () { setState("stalled"); });
    });
  }

  stage.addEventListener("click", function () {
    var s = body.dataset.state;
    if (s === "stalled" || (s === "playing" && film.muted)) { fromStart(); return; }
    if (s === "playing") { if (film.paused) { film.play(); } else { film.pause(); } showBar(); }
  });
  sound.addEventListener("click", function (e) { e.stopPropagation(); fromStart(); });
  replay.addEventListener("click", function (e) { e.stopPropagation(); fromStart(); });
  ask.addEventListener("click", function (e) { e.stopPropagation(); });
  bar.addEventListener("click", function (e) {
    e.stopPropagation();
    var box = bar.getBoundingClientRect();
    if (film.duration) { film.currentTime = film.duration * Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)); }
    showBar();
  });
  stage.addEventListener("pointermove", showBar);
  document.addEventListener("keydown", function (e) {
    if (e.key === " " || e.key === "k") { e.preventDefault(); if (film.paused) { film.play(); } else { film.pause(); } showBar(); }
    else if (e.key === "ArrowRight") { film.currentTime = Math.min(film.duration || 0, film.currentTime + 10); showBar(); }
    else if (e.key === "ArrowLeft") { film.currentTime = Math.max(0, film.currentTime - 10); showBar(); }
    else if (e.key === "f") { fullscreen(); }
  });
  film.addEventListener("timeupdate", function () {
    if (film.duration) { fill.style.width = (100 * film.currentTime / film.duration) + "%"; }
  });
  film.addEventListener("volumechange", buttons);
  film.addEventListener("ended", function () { setState("ended"); });

  autostart();
})();
