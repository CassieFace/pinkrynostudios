/* PinkRyno Studios: the home landscape.
   The hills are one wide strip that scrolls sideways (touch, trackpad, or a
   mouse drag). Picking a character walks the camera along the hills to it,
   past the others, with a gentle pull-back, then shows the sign beside it (its
   game's stop) and says where it is. The shy friend behind the bush at the end
   is an Easter egg: pressing it only makes it wiggle (a still peek under
   reduced motion) and say peekaboo, with no walk and no link. Arrow keys move
   between characters, Enter or Space walks (or wiggles), and Escape or Home
   walks back to the start. Under reduced motion every move is an instant jump.
   Without this file the strip still scrolls and its links work. It fetches
   nothing and stores nothing. */
(function () {
  "use strict";

  var land = document.querySelector("[data-land]");
  if (!land) return;
  var scroller = land.querySelector(".land-scroller");
  var camera = land.querySelector(".land-camera");
  var status = land.querySelector(".land-status");
  var back = land.querySelector(".land-back");
  var hint = land.querySelector(".land-hint");
  // Every character in trail order: Rosie and each game's character walk; the peeker only wiggles.
  var walkers = [].slice.call(land.querySelectorAll(".walker, .peeker"));
  var depths = [].slice.call(land.querySelectorAll(".land-depth"));
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  // site.css moves the far layers with a scroll-driven animation where it can; this file does it elsewhere.
  var cssDepth = window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()");
  var run = 0;
  var here = null;
  var drag = null;
  var dragged = false;
  var queued = false;
  if (!scroller || !camera || !walkers.length) return;

  scroller.classList.add("is-live");
  scroller.tabIndex = -1;
  walkers.forEach(function (button, index) {
    button.disabled = false;
    button.tabIndex = index ? -1 : 0;
  });
  if (hint) hint.hidden = false;

  function spot(button) {
    return button.closest(".spot");
  }

  function limit() {
    return scroller.scrollWidth - scroller.clientWidth;
  }

  // The scroll position that puts a character in the middle of the screen.
  function centre(button) {
    var box = spot(button);
    return Math.max(0, Math.min(limit(), box.offsetLeft + box.offsetWidth / 2 - scroller.clientWidth / 2));
  }

  function inView(button) {
    var box = spot(button).getBoundingClientRect();
    var view = scroller.getBoundingClientRect();
    return box.left >= view.left && box.right <= view.right;
  }

  function depth() {
    if (cssDepth) return;
    var x = still.matches ? 0 : scroller.scrollLeft;
    depths.forEach(function (layer) {
      var lag = parseFloat(getComputedStyle(layer).getPropertyValue("--lag")) || 0;
      layer.style.transform = "translate3d(" + (x * lag).toFixed(1) + "px,0,0)";
    });
  }

  // A gentle pull-back while walking, never so far that an end of the strip shows.
  function zoom(scale, x) {
    var width = scroller.clientWidth;
    var origin = x + width / 2;
    scale = Math.max(scale, 1 - x / origin, width / 2 / Math.max(1, scroller.scrollWidth - origin));
    camera.style.transformOrigin = origin.toFixed(1) + "px 100%";
    camera.style.transform = scale < 0.999 ? "scale(" + scale.toFixed(4) + ")" : "";
  }

  function halt() {
    run++;
    scroller.classList.remove("is-walking");
    camera.style.transform = "";
  }

  // Pans to x in about 1 to 1.8 s (eased like a stroll), or jumps there under reduced motion.
  function glide(x, done) {
    var id = ++run;
    var from = scroller.scrollLeft;
    var distance = x - from;
    var time = Math.min(1800, Math.max(1050, 750 + Math.abs(distance) * 0.55));
    var start = performance.now();
    if (still.matches || Math.abs(distance) < 2) {
      scroller.scrollLeft = x;
      depth();
      done();
      return;
    }
    scroller.classList.add("is-walking");
    requestAnimationFrame(function step(now) {
      if (id !== run) return;
      var t = Math.min(1, (now - start) / time);
      var at = from + distance * (0.5 - Math.cos(Math.PI * t) / 2);
      scroller.scrollLeft = at;
      zoom(1 - 0.06 * Math.sin(Math.PI * t), at);
      depth();
      if (t < 1) {
        requestAnimationFrame(step);
        return;
      }
      halt();
      done();
    });
  }

  function say(text) {
    if (!status) return;
    status.textContent = "";
    setTimeout(function () {
      status.textContent = text;
    }, 60);
  }

  // Back shows whenever the camera is away from the start; the hint goes once anyone moves.
  function away() {
    var off = Boolean(here) || scroller.scrollLeft > 24;
    if (back) back.hidden = !off;
    if (hint && off) hint.hidden = true;
  }

  function show(button) {
    [].forEach.call(land.querySelectorAll(".spot.is-here"), function (box) {
      box.classList.remove("is-here");
      var sign = box.querySelector(".arrive");
      if (sign) sign.hidden = true;
    });
    here = button;
    if (button) {
      var box = spot(button);
      var sign = box.querySelector(".arrive");
      box.classList.add("is-here");
      if (sign) sign.hidden = false;
    }
    away();
  }

  // Only one character is in the Tab order at a time; arrow keys move between them.
  function current(button) {
    walkers.forEach(function (other) {
      other.tabIndex = other === button ? 0 : -1;
    });
  }

  function walk(button) {
    current(button);
    show(null);
    glide(centre(button), function () {
      show(button);
      say(button.getAttribute("data-say"));
    });
  }

  // The Easter egg: a wiggle, or a still peek under reduced motion. Never a walk, a sign, or a link.
  function peekaboo(button) {
    var pose = still.matches ? "is-peeking" : "is-wiggling";
    button.classList.remove("is-wiggling", "is-peeking");
    void button.offsetWidth;
    button.classList.add(pose);
    clearTimeout(button.peekTimer);
    button.peekTimer = setTimeout(function () {
      button.classList.remove(pose);
    }, still.matches ? 1200 : 950);
    say(button.getAttribute("data-say"));
  }

  function home() {
    var first = walkers[0];
    current(first);
    show(null);
    first.focus({ preventScroll: true });
    glide(0, function () {
      away();
      say(land.getAttribute("data-back-say"));
    });
  }

  walkers.forEach(function (button) {
    button.addEventListener("click", function (event) {
      if (dragged) {
        event.preventDefault();
        return;
      }
      button.focus({ preventScroll: true });
      if (button.classList.contains("peeker")) peekaboo(button);
      else walk(button);
    });
  });
  if (back) back.addEventListener("click", home);

  land.addEventListener("keydown", function (event) {
    if (event.key === "Escape" || event.key === "Home") {
      event.preventDefault();
      home();
      return;
    }
    var index = walkers.indexOf(document.activeElement);
    var next = { ArrowRight: index + 1, ArrowLeft: index - 1, End: walkers.length - 1 }[event.key];
    if (index < 0 || next === undefined) return;
    event.preventDefault();
    var button = walkers[Math.max(0, Math.min(walkers.length - 1, next))];
    current(button);
    button.focus({ preventScroll: true });
    if (!inView(button)) glide(centre(button), away);
  });

  scroller.addEventListener("scroll", function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      depth();
      away();
    });
  }, { passive: true });

  // A visitor's own touch or sideways wheel takes over from a walk.
  scroller.addEventListener("touchstart", halt, { passive: true });
  scroller.addEventListener("wheel", function (event) {
    if (event.deltaX) halt();
  }, { passive: true });

  // Mouse drag to pan, for screens without touch or a trackpad. A drag is never a click.
  scroller.addEventListener("pointerdown", function (event) {
    if (event.pointerType !== "mouse" || event.button) return;
    drag = { x: event.clientX, left: scroller.scrollLeft, id: event.pointerId };
    dragged = false;
  });
  scroller.addEventListener("pointermove", function (event) {
    if (!drag) return;
    var dx = event.clientX - drag.x;
    if (!dragged && Math.abs(dx) > 6) {
      dragged = true;
      halt();
      scroller.classList.add("is-dragging");
      scroller.setPointerCapture(drag.id);
    }
    if (dragged) scroller.scrollLeft = drag.left - dx;
  });
  function release() {
    if (!drag) return;
    drag = null;
    scroller.classList.remove("is-dragging");
    setTimeout(function () {
      dragged = false;
    }, 0);
  }
  scroller.addEventListener("pointerup", release);
  scroller.addEventListener("pointercancel", release);
  scroller.addEventListener("click", function (event) {
    if (dragged) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  scroller.addEventListener("dragstart", function (event) {
    event.preventDefault();
  });

  window.addEventListener("resize", function () {
    if (here) scroller.scrollLeft = centre(here);
    depth();
  });

  depth();
  away();
})();
