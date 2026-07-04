/* =================================================================
   Zebraworks HERO product-story animation
   External build — commit to GitHub, serve via jsDelivr.

   Requires GSAP on the page (Webflow: Site Settings -> Custom Code ->
   enable GSAP). Uses window.gsap; no CDN import here.

   Loaded from a Webflow Code Embed as a single line:
     <script src="https://cdn.jsdelivr.net/gh/USER/REPO@vX.Y.Z/zebraworks-hero.js"></script>

   The bootstrap at the bottom waits for BOTH DOM-ready and GSAP, so
   where the embed sits on the page and what order scripts load in
   no longer matter.
   ================================================================= */
(function () {

  function initHero() {

  // ---- Pacing knob ----
  // Multiplies every dwell (the holds/waits between beats plus the final hold
  // before the loop). <1 tightens the pacing / feels faster; >1 loosens it.
  // Motion durations themselves are untouched — this only scales the pauses.
  var DWELL_MULT = 0.5;
  function dwell(sec) { return sec * DWELL_MULT; }

  var center = document.querySelector('[stage-one="center"]');
  var cards = {
    one:   document.querySelector('[stage-one="card-one"]'),
    two:   document.querySelector('[stage-one="card-two"]'),
    three: document.querySelector('[stage-one="card-three"]'),
    four:  document.querySelector('[stage-one="card-four"]')
  };

  if (!center || !cards.one || !cards.two || !cards.three || !cards.four) {
    console.warn("[hero-anim] Missing stage-one elements — check data attributes.");
    return;
  }

  // ---- Chart panel (merged into card three) ----
  // Card three morphs into the bar chart. We inject the SVG once, hidden, so
  // the whole thing lives in this embed rather than needing Webflow markup.
  // The chart fills card three (which is grown to 400x300 in its beat below).
  var CHART_SVG =
    '<svg class="sbills-chart-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bills chart">' +
    '<line x1="8.00" y1="292.00" x2="392.00" y2="292.00" stroke="#ececef" stroke-width="1"/>' +
    '<line x1="8.00" y1="222.00" x2="392.00" y2="222.00" stroke="#ececef" stroke-width="1"/>' +
    '<line x1="8.00" y1="152.00" x2="392.00" y2="152.00" stroke="#ececef" stroke-width="1"/>' +
    '<line x1="8.00" y1="82.00" x2="392.00" y2="82.00" stroke="#ececef" stroke-width="1"/>' +
    '<rect x="15.78" y="215.00" width="22.85" height="77.00" fill="#FBD84E"/>' +
    '<rect x="15.78" y="154.80" width="22.85" height="60.20" fill="#F5931F"/>' +
    '<rect x="15.78" y="96.00" width="22.85" height="58.80" fill="#D42E5F"/>' +
    '<rect x="54.18" y="188.40" width="22.85" height="103.60" fill="#FBD84E"/>' +
    '<rect x="54.18" y="89.00" width="22.85" height="99.40" fill="#F5931F"/>' +
    '<rect x="54.18" y="28.80" width="22.85" height="60.20" fill="#D42E5F"/>' +
    '<rect x="92.58" y="272.40" width="22.85" height="19.60" fill="#FBD84E"/>' +
    '<rect x="92.58" y="243.00" width="22.85" height="29.40" fill="#F5931F"/>' +
    '<rect x="92.58" y="223.40" width="22.85" height="19.60" fill="#D42E5F"/>' +
    '<rect x="130.98" y="252.80" width="22.85" height="39.20" fill="#FBD84E"/>' +
    '<rect x="130.98" y="212.20" width="22.85" height="40.60" fill="#F5931F"/>' +
    '<rect x="130.98" y="195.40" width="22.85" height="16.80" fill="#D42E5F"/>' +
    '<rect x="169.38" y="248.60" width="22.85" height="43.40" fill="#FBD84E"/>' +
    '<rect x="169.38" y="203.80" width="22.85" height="44.80" fill="#F5931F"/>' +
    '<rect x="169.38" y="163.20" width="22.85" height="40.60" fill="#D42E5F"/>' +
    '<rect x="207.78" y="262.60" width="22.85" height="29.40" fill="#FBD84E"/>' +
    '<rect x="207.78" y="227.60" width="22.85" height="35.00" fill="#F5931F"/>' +
    '<rect x="207.78" y="208.00" width="22.85" height="19.60" fill="#D42E5F"/>' +
    '<rect x="246.18" y="271.00" width="22.85" height="21.00" fill="#FBD84E"/>' +
    '<rect x="246.18" y="243.00" width="22.85" height="28.00" fill="#F5931F"/>' +
    '<rect x="246.18" y="229.00" width="22.85" height="14.00" fill="#D42E5F"/>' +
    '<rect x="284.58" y="276.60" width="22.85" height="15.40" fill="#FBD84E"/>' +
    '<rect x="284.58" y="268.20" width="22.85" height="8.40" fill="#F5931F"/>' +
    '<rect x="284.58" y="265.40" width="22.85" height="2.80" fill="#D42E5F"/>' +
    '<rect x="322.98" y="282.20" width="22.85" height="9.80" fill="#FBD84E"/>' +
    '<rect x="322.98" y="271.00" width="22.85" height="11.20" fill="#F5931F"/>' +
    '<rect x="322.98" y="258.40" width="22.85" height="12.60" fill="#D42E5F"/>' +
    '<rect x="361.38" y="290.60" width="22.85" height="1.40" fill="#FBD84E"/>' +
    '<rect x="361.38" y="289.20" width="22.85" height="1.40" fill="#F5931F"/>' +
    '<polyline points="27.20,22.18 65.60,85.82 104.00,146.91 142.40,162.18 180.80,172.36 219.20,185.09 257.60,246.18 296.00,243.64 334.40,265.53 372.80,290.98" fill="none" stroke="#A78BE8" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<circle cx="27.20" cy="22.18" r="2.5" fill="#A78BE8"/>' +
    '<circle cx="65.60" cy="85.82" r="2.5" fill="#A78BE8"/>' +
    '<circle cx="104.00" cy="146.91" r="2.5" fill="#A78BE8"/>' +
    '<circle cx="142.40" cy="162.18" r="2.5" fill="#A78BE8"/>' +
    '<circle cx="180.80" cy="172.36" r="2.5" fill="#A78BE8"/>' +
    '<circle cx="219.20" cy="185.09" r="2.5" fill="#A78BE8"/>' +
    '<circle cx="257.60" cy="246.18" r="2.5" fill="#A78BE8"/>' +
    '<circle cx="296.00" cy="243.64" r="2.5" fill="#A78BE8"/>' +
    '<circle cx="334.40" cy="265.53" r="2.5" fill="#A78BE8"/>' +
    '<circle cx="372.80" cy="290.98" r="2.5" fill="#A78BE8"/>' +
    '</svg>';

  var CHART_BASELINE_Y = 292; // the x-axis line the bars grow up from
  var CHART_TOP_GAP = 48;     // px reserved at the top of card three for its
                              // title; the chart panel sits below this strip

  var chartWrap = document.createElement("div");
  chartWrap.className = "sbills-chart-wrap";
  chartWrap.innerHTML = CHART_SVG;
  cards.three.appendChild(chartWrap);
  // Host the (absolute) chart inside card three and clip it while the card
  // is still small so nothing spills before the panel has grown. The chart
  // starts below the top gap so card three's title stays uncovered.
  // NOTE: only promote to relative if it's static — the stage-one cards are
  // absolutely positioned (that's what centers them), and an absolute element
  // already anchors its absolute children, so overriding position here would
  // knock card three out of its centered start and fling it during the pop.
  if (getComputedStyle(cards.three).position === "static") {
    cards.three.style.position = "relative";
  }
  cards.three.style.overflow = "hidden";
  chartWrap.style.top = CHART_TOP_GAP + "px"; // overrides the CSS inset top

  var chartSvg  = chartWrap.querySelector("svg");
  var chartLine = chartWrap.querySelector("polyline");
  var chartDots = Array.prototype.slice.call(chartWrap.querySelectorAll("circle"));

  // Group the stacked segments by bar (shared x), ordered right → left so the
  // rise can stagger from the right. Each bar's three segments animate as one.
  var barGroups = {};
  Array.prototype.slice.call(chartSvg.querySelectorAll("rect")).forEach(function (r) {
    var k = r.getAttribute("x");
    (barGroups[k] = barGroups[k] || []).push(r);
  });
  var barsRightToLeft = Object.keys(barGroups)
    .sort(function (a, b) { return parseFloat(b) - parseFloat(a); })
    .map(function (k) { return barGroups[k]; });

  // Card three's title, swapped when the chart appears. Optional — if it's
  // absent we just skip the swap. Capture the current text so the loop can
  // restore it (the new text is set forward each cycle by a timeline call).
  var cardThreeHeader = document.querySelector('[stage-one="card-three-header"]');
  var headerOriginalText = cardThreeHeader ? cardThreeHeader.textContent : "";
  var HEADER_CHART_TEXT = "Bills per Biller";

  // Stage two's first card — revealed as the "back" of card three via a flip.
  // Optional; if absent, the flip still plays and just fades card three out.
  var stageTwoCardOne = document.querySelector('[stage-two="card-one"]');

  // The send button lives inside card one (beside its card sibling). It stays
  // hidden until card one has settled, then slides in from the left.
  var sendButton = document.querySelector('[stage-two="send-button"]');
  var SEND_BTN_OFFSET = -40; // px left of its slot — starts tucked behind the card
  var CARD_ONE_RECENTER_X = -25; // card one shifts left as the button appears,
                                 // so the card+button unit stays centered
                                 // (≈ half the button's added width — tune to taste)

  // Card one's first child — the email card. It sits to the left of the send
  // button; giving it the higher z-index is what lets the button read as
  // emerging from behind it, and it's what "flies into" the button when sent.
  var emailCard = document.querySelector('[stage-two="email-card"]');

  // Inbox reveal (the only two children of inbox-container): a notification
  // rises into place as the email sends, then its title fades in. Optional.
  var emailNotif = document.querySelector('[stage-two="email-notif"]');
  var inboxTitle = document.querySelector('[stage-two="inbox-title"]');
  var NOTIF_RISE = 50; // px it travels up from below while fading in

  // The portal — the element the notification expands into. Fades in once the
  // notification has grown to its 700x600 footprint. Optional.
  var portal = document.querySelector('[stage-two="portal"]');

  // A small arrow inside the portal's submit button — slides in from the left
  // as a subtle finishing touch once the portal is up. Optional.
  var portalArrow = document.querySelector('[stage-two="portal-arrow"]');
  var ARROW_OFFSET = -12; // px left of its slot — small, since it's a subtle move

  // Stage three's expand target — card four grows and is replaced by this.
  // Optional.
  var forecast = document.querySelector('[stage-three="forecast"]');

  // ---- Forecast donut ----
  // A ring chart injected into the forecast card's lower white space, offset
  // below the title/legend strip. Each colored segment is a full circle
  // stroked with only its arc's worth of dash, rotated to its clockwise slot.
  // The fill animation grows each segment's dash length from 0 — a zero-length
  // dash renders nothing, which avoids the sliver a dash-offset seam leaves at
  // the segment start. Percentages per the brief: 90 / 5 / 3 / 2.
  var forecastDonut = null;
  if (forecast) {
    var D_CX = 250, D_CY = 275; // center: horizontally centered, pushed below
                                // the ~150px title+legend strip into the white
    var D_R = 92, D_SW = 50;    // ring radius + thickness (donut hole ≈ 0.57)
    var D_C = 2 * Math.PI * D_R;
    var donutSegs = [
      { color: "#4caf51", frac: 0.90 },
      { color: "#ffeb3a", frac: 0.05 },
      { color: "#ff9800", frac: 0.03 },
      { color: "#f44336", frac: 0.02 }
    ];
    var circles = "";
    var accFrac = 0;
    donutSegs.forEach(function (s) {
      s.len = s.frac * D_C;
      s.start = accFrac; // cumulative start fraction (clockwise from top)
      var rot = -90 + s.start * 360; // -90 puts the start at 12 o'clock; the
                                     // cumulative fraction slots each segment
      circles +=
        '<circle cx="' + D_CX + '" cy="' + D_CY + '" r="' + D_R + '" fill="none"' +
        ' stroke="' + s.color + '" stroke-width="' + D_SW + '"' +
        ' stroke-dasharray="0 ' + D_C + '"' +
        ' transform="rotate(' + rot + ' ' + D_CX + ' ' + D_CY + ')" />';
      accFrac += s.frac;
    });

    var donutWrap = document.createElement("div");
    donutWrap.className = "forecast-donut-wrap";
    donutWrap.innerHTML =
      '<svg class="forecast-donut-svg" viewBox="0 0 500 400" ' +
      'preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">' +
      circles + '</svg>';
    forecast.appendChild(donutWrap);
    // Anchor the absolute donut, but only if forecast is static — don't
    // override an absolute/positioned centering (same trap as card three).
    if (getComputedStyle(forecast).position === "static") {
      forecast.style.position = "relative";
    }

    var donutEls = Array.prototype.slice.call(donutWrap.querySelectorAll("circle"));
    forecastDonut = {
      C: D_C,
      segs: donutEls.map(function (el, i) {
        return { el: el, len: donutSegs[i].len, frac: donutSegs[i].frac, start: donutSegs[i].start };
      })
    };
    // Start every arc hidden (zero-length dash = nothing rendered), ready to
    // grow on. No stroke-dashoffset, so there's no seam sliver at the start.
    forecastDonut.segs.forEach(function (s) {
      s.el.style.strokeDasharray = "0 " + forecastDonut.C;
    });
  }

  // Corner offsets from center (px), with deliberate variance so it
  // doesn't read as a perfect grid. Transform-only — no top/left.
  var POS = {
    one:   { x: -135, y: -108 }, // upper left
    two:   { x:  123, y: -125 }, // upper right
    three: { x: -118, y:  115 }, // lower left
    four:  { x:  140, y:  103 }  // lower right
  };

  // Number count-up targets. `decimals` preserves the authored precision;
  // `suffix` (e.g. "M") stays put while the digits scroll.
  var NUMBERS = {
    one:   { value: 38.7, decimals: 1, suffix: "M" },
    two:   { value: 40.7, decimals: 1, suffix: ""  },
    three: { value: 2.21, decimals: 2, suffix: "M" },
    four:  { value: 8.58, decimals: 2, suffix: "M" }
  };

  var numEls = {
    one:   document.querySelector('[stage-one="card-one-number"]'),
    two:   document.querySelector('[stage-one="card-two-number"]'),
    three: document.querySelector('[stage-one="card-three-number"]'),
    four:  document.querySelector('[stage-one="card-four-number"]')
  };

  // GSAP tweens these proxies; onUpdate writes the formatted string.
  var numProxy = { one: { v: 0 }, two: { v: 0 }, three: { v: 0 }, four: { v: 0 } };

  function renderNumber(key) {
    var el = numEls[key];
    if (!el) return;
    el.textContent = numProxy[key].v.toFixed(NUMBERS[key].decimals) + NUMBERS[key].suffix;
  }

  // Initial state: collapsed on center, hidden.
  // autoAlpha = opacity + visibility (keeps hidden cards non-interactive).
  gsap.set([cards.one, cards.two, cards.three, cards.four], {
    x: 0, y: 0, scale: 0, rotation: 0, autoAlpha: 0, transformOrigin: "50% 50%"
  });

  // Center starts edge-on so it can turn in to face the viewer as the very
  // first beat. transformPerspective gives the flip real depth without
  // relying on the Webflow parent having a perspective set. At -90 the
  // element is a zero-width sliver (effectively invisible) even while paused
  // pre-load. These values are the baseline the loop resets to.
  gsap.set(center, {
    transformPerspective: 800,
    transformOrigin: "50% 50%",
    rotationY: -90,
    autoAlpha: 1
  });

  // Chart starts fully hidden; bars collapsed onto the x-axis (scaleY 0 with
  // the origin pinned to the baseline so they grow upward), line + dots faded
  // out. These are the states the loop resets to.
  gsap.set(chartWrap, { autoAlpha: 0 });
  gsap.set(chartSvg.querySelectorAll("rect"), {
    svgOrigin: "200 " + CHART_BASELINE_Y,
    scaleY: 0
  });
  gsap.set([chartLine].concat(chartDots), { autoAlpha: 0 });

  // Card three needs its own perspective for the stage-two flip later. It has
  // no visual effect until a rotationY is applied, so it's safe to set now.
  gsap.set(cards.three, { transformPerspective: 800 });

  // Stage-two card one is the "back" of card three's flip: pre-rotated to the
  // opposite edge-on (+90 the other way) and hidden, so when card three
  // vanishes at 90° it takes over and turns to flat. Baseline for the loop.
  if (stageTwoCardOne) {
    gsap.set(stageTwoCardOne, {
      transformPerspective: 800,
      transformOrigin: "50% 50%",
      rotationY: -90,
      x: 0,
      y: 0,
      autoAlpha: 0
    });
  }

  // Send button hidden + non-interactive (autoAlpha uses visibility:hidden)
  // and parked to the left of its slot, ready to slide in later. Lower z so it
  // sits behind the email card while parked (emerges from behind it).
  if (sendButton) {
    gsap.set(sendButton, { x: SEND_BTN_OFFSET, autoAlpha: 0, zIndex: 1 });
  }
  // Email card above the button; center origin so it shrinks to its own center
  // when it flies into the button.
  if (emailCard) {
    gsap.set(emailCard, { transformOrigin: "50% 50%", zIndex: 2 });
  }

  // Inbox children hidden to start; the notification is parked below its slot
  // so it can rise up into place. Center origin so its later click-pop scales
  // symmetrically.
  if (emailNotif) gsap.set(emailNotif, { y: NOTIF_RISE, autoAlpha: 0, transformOrigin: "50% 50%" });
  if (inboxTitle) gsap.set(inboxTitle, { autoAlpha: 0 });
  // Portal hidden to start. Setting transform props here also makes GSAP parse
  // the portal's existing transform, capturing the 0.8 scale it has in Webflow
  // so the later flip rotates without dropping that scale. rotationY 0 is the
  // baseline the loop resets to.
  if (portal) gsap.set(portal, {
    autoAlpha: 0,
    transformPerspective: 800,
    transformOrigin: "50% 50%",
    rotationY: 0
  });

  // Portal arrow parked to the left and hidden, ready to slide in.
  if (portalArrow) gsap.set(portalArrow, { x: ARROW_OFFSET, autoAlpha: 0 });

  // Forecast hidden until card four expands into it.
  if (forecast) gsap.set(forecast, { autoAlpha: 0 });

  // Start each counter at its zero-formatted value (hidden until fade-in).
  ["one", "two", "three", "four"].forEach(renderNumber);

  // ---- Master timeline (stages get appended to this as we build) ----
  var tl = gsap.timeline({
    repeat: -1,
    paused: true, // playback is owned by the visibility observer below
    onRepeat: function () {
      // Non-tweened state (text swaps, cleared inline sizes) doesn't rewind
      // on loop, and the timeline now ends mid-scene (card four centered), so
      // snap everything back to the intro baseline at the seam.
      resetIntroState();
    }
  });

  // ---- Reusable intro builders ----
  // The opening sequence (center flips in, cards pop + count, water float,
  // exit fade keeping one card, that card glides to center) plays twice: once
  // opening stage one (focus: card three) and again as the bridge into stage
  // three (focus: card four). Prefixed labels keep the two passes distinct.
  var order = ["one", "two", "three", "four"];
  var STAGGER = 0.12;
  var FOCUS_SCALE = 1.2; // the focused card's resting size once centered

  // Water-float waypoints: x/y offsets (px) from the card's resting POS,
  // r = tilt (deg), d = segment duration (s). Uneven d values are what break
  // the metronome feel — keep them irregular when tuning. The three d's per
  // card sum to 1.5s: the full idle-float dwell after the cards pop out.
  var FLOAT = {
    one:   [ { x:  1.5, y: -4.0, r: -0.5, d: 0.55 }, { x: -2.0, y: -1.5, r:  0.4, d: 0.46 }, { x: 0, y: 0, r: 0, d: 0.49 } ],
    two:   [ { x: -2.5, y:  3.0, r:  0.5, d: 0.46 }, { x:  2.0, y:  1.0, r: -0.35, d: 0.59 }, { x: 0, y: 0, r: 0, d: 0.45 } ],
    three: [ { x: -3.0, y: -2.0, r:  0.4, d: 0.61 }, { x: -1.0, y:  2.5, r: -0.45, d: 0.38 }, { x: 0, y: 0, r: 0, d: 0.51 } ],
    four:  [ { x:  3.0, y:  3.5, r: -0.45, d: 0.49 }, { x:  1.5, y: -2.0, r:  0.5, d: 0.55 }, { x: 0, y: 0, r: 0, d: 0.46 } ]
  };

  // Snaps every intro element back to its pre-intro baseline. Called (while
  // everything is off-screen/hidden) before the intro replays mid-timeline,
  // and on each loop so the timeline always restarts from a clean slate.
  function resetIntroState() {
    gsap.set([cards.one, cards.two, cards.three, cards.four], {
      x: 0, y: 0, scale: 0, rotation: 0, rotationY: 0, autoAlpha: 0
    });
    // Drop any inline width/height an expand beat applied (card three's chart,
    // card four's forecast), returning cards to their authored Webflow sizes.
    gsap.set([cards.one, cards.two, cards.three, cards.four], { clearProps: "width,height" });
    gsap.set(center, { rotationY: -90, autoAlpha: 1 });
    // Chart back to dormant: hidden, bars on the baseline, line/dots out.
    gsap.set(chartWrap, { autoAlpha: 0 });
    gsap.set(chartSvg.querySelectorAll("rect"), { scaleY: 0 });
    gsap.set([chartLine].concat(chartDots), { autoAlpha: 0 });
    // Forecast hidden again.
    if (forecast) gsap.set(forecast, { autoAlpha: 0 });
    // Donut arcs back to un-drawn (zero-length dash).
    if (forecastDonut) {
      forecastDonut.segs.forEach(function (s) {
        s.el.style.strokeDasharray = "0 " + forecastDonut.C;
      });
    }
    // Title restored.
    if (cardThreeHeader) {
      cardThreeHeader.textContent = headerOriginalText;
      gsap.set(cardThreeHeader, { autoAlpha: 1 });
    }
    // Numbers back to zero and visible (content fades on expand hid some).
    order.forEach(function (key) {
      numProxy[key].v = 0;
      renderNumber(key);
      if (numEls[key]) gsap.set(numEls[key], { autoAlpha: 1 });
    });
  }

  // Center flips in, cards pop out + count up, then water-float in place.
  function addIntro(prefix) {
    tl.addLabel(prefix + "-center-intro");

    // The center turns in from edge-on to face-on like a 3D card — a
    // rightward pivot (rotationY -90 → 0), decelerating into place. The four
    // cards don't begin until this completes.
    tl.to(center, {
      rotationY: 0,
      duration: 0.65,
      ease: "power2.out"
    }, prefix + "-center-intro");

    tl.addLabel(prefix + "-cards"); // lands after the flip → cards wait for it

    // Each card: movement/fade on power3, scale on back.out for the "pop",
    // count-up matched to the pop duration so digits settle as the card lands.
    order.forEach(function (key, i) {
      var at = prefix + "-cards+=" + (i * STAGGER);
      tl.to(cards[key], {
        x: POS[key].x,
        y: POS[key].y,
        autoAlpha: 1,
        duration: 0.9,
        ease: "power3.out"
      }, at);
      tl.to(cards[key], {
        scale: 1,
        duration: 0.9,
        ease: "back.out(1.8)"
      }, at);
      tl.to(numProxy[key], {
        v: NUMBERS[key].value,
        duration: 0.9,
        ease: "power2.out",
        onUpdate: renderNumber,
        onUpdateParams: [key]
      }, at);
    });

    // Idle float — each card starts the instant its own pop lands (pop eases
    // resolve at zero velocity, sine.inOut picks up seamlessly) and wanders
    // its own waypoint path like something suspended in water.
    order.forEach(function (key, i) {
      var landAt = prefix + "-cards+=" + (i * STAGGER + 0.9);
      var cardFloat = gsap.timeline();
      FLOAT[key].forEach(function (seg) {
        cardFloat.to(cards[key], {
          x: POS[key].x + seg.x,
          y: POS[key].y + seg.y,
          rotation: seg.r,
          duration: seg.d,
          ease: "sine.inOut"
        });
      });
      tl.add(cardFloat, landAt);
    });
    tl.addLabel(prefix + "-idle-end");
  }

  // Everything fades except the kept card, right as the idle float settles.
  function addExitKeeping(keepKey, prefix) {
    tl.addLabel(prefix + "-exit");
    var fadeTargets = [center];
    order.forEach(function (k) { if (k !== keepKey) fadeTargets.push(cards[k]); });
    tl.to(fadeTargets, {
      autoAlpha: 0,
      duration: 0.5,
      ease: "power1.out"
    }, prefix + "-exit");
  }

  // The kept card glides from its corner to dead center, growing slightly —
  // power3.inOut so it reads as a smooth drift-and-grow, not a shot.
  function addFocusGlide(key, prefix) {
    tl.addLabel(prefix + "-focus");
    tl.to(cards[key], {
      x: 0,
      y: 0,
      scale: FOCUS_SCALE,
      duration: 0.8,
      ease: "power3.inOut"
    }, prefix + "-focus");
  }

  // Tactile "click" pop: a quick enlarge then a lightly-sprung settle back.
  // baseScale is the element's resting scale (1, or the focus size); atPos is
  // where the enlarge starts, and the settle chains right after it.
  function addClickPop(target, baseScale, atPos) {
    tl.to(target, {
      scale: baseScale * 1.07,
      duration: 0.16,
      ease: "power2.out"
    }, atPos);
    tl.to(target, {
      scale: baseScale,
      duration: 0.42,
      ease: "back.out(1.6)"
    }, ">"); // immediately after the enlarge
  }

  // Expand a card to w×h while fading its content (direct children) out, then
  // crossfade it to a replacement element — "the card becomes the next thing".
  // Adds prefix+"-expand" (grow starts, right after whatever preceded) and
  // prefix+"-in" (replacement fully in) labels for chaining. width/height (not
  // scale) hits an exact, possibly different-aspect target; scale returns to 1.
  // Same centering caveat as elsewhere: stays put only if the card is centered
  // by a size-agnostic method.
  function addExpandReplace(prefix, target, w, h, replacement) {
    var EXPAND_DUR = 0.6;
    var CROSS_DUR = 0.4;
    tl.addLabel(prefix + "-expand");
    tl.to(target, {
      width: w,
      height: h,
      scale: 1,
      duration: EXPAND_DUR,
      ease: "power3.inOut"
    }, prefix + "-expand");

    var content = target.children.length
      ? Array.prototype.slice.call(target.children)
      : null;
    if (content) {
      tl.to(content, {
        autoAlpha: 0,
        duration: 0.3,
        ease: "power1.out"
      }, prefix + "-expand");
    }

    if (replacement) {
      var crossAt = prefix + "-expand+=" + EXPAND_DUR;
      tl.to(replacement, { autoAlpha: 1, duration: CROSS_DUR, ease: "power1.out" }, crossAt);
      tl.to(target, { autoAlpha: 0, duration: CROSS_DUR, ease: "power1.out" }, crossAt);
    }
    tl.addLabel(prefix + "-in", prefix + "-expand+=" + (EXPAND_DUR + CROSS_DUR));
  }

  // ================= STAGE ONE =================
  addIntro("s1");
  addExitKeeping("three", "s1");
  addFocusGlide("three", "s1");

  // 500ms after card three lands centered, the click pop.
  var clickAt = "s1-focus+=" + (0.8 + dwell(0.5)); // 0.8s glide + 0.5s hold
  addClickPop(cards.three, FOCUS_SCALE, clickAt);

  // ---- Card three becomes the chart ----
  // Right after the click, card three grows into a 400x300 panel while its
  // number fades out, then the chart reveals and the bars rise from the
  // x-axis one stacked bar at a time, starting from the right.
  tl.addLabel("chart-reveal");

  // Grow to fit the title strip on top plus the full 400x300 chart below it.
  // This is width/height (not scale) on purpose: card three's aspect (134x79)
  // differs from the target, so a uniform scale can't hit it without
  // distortion. scale returns to 1 so the box is exact. This stays centered as
  // it grows IF card three is centered by a size-agnostic method (absolute +
  // inset:0 + margin auto, or a flex/grid parent) — the usual Webflow
  // "centered" setup. If it's anchored top-left instead, it'll grow toward the
  // bottom-right; tell me and I'll compensate x/y. transformOrigin keeps the
  // scale part centered.
  tl.to(cards.three, {
    width: 400,
    height: 300 + CHART_TOP_GAP,
    scale: 1,
    duration: 0.6,
    ease: "power3.inOut"
  }, "chart-reveal");

  // The number fades out as the panel starts opening.
  if (numEls.three) {
    tl.to(numEls.three, {
      autoAlpha: 0,
      duration: 0.3,
      ease: "power1.out"
    }, "chart-reveal");
  }

  // Title crossfades to the chart label as the panel opens: fade the old text
  // out, swap the words at the midpoint (invisible), fade the new text in.
  if (cardThreeHeader) {
    tl.to(cardThreeHeader, {
      autoAlpha: 0,
      duration: 0.25,
      ease: "power1.in"
    }, "chart-reveal");
    tl.call(function () {
      cardThreeHeader.textContent = HEADER_CHART_TEXT;
    }, null, "chart-reveal+=0.25");
    tl.to(cardThreeHeader, {
      autoAlpha: 1,
      duration: 0.3,
      ease: "power1.out"
    }, "chart-reveal+=0.25");
  }

  // Chart container fades in (axis/gridlines) as the panel nears full size;
  // bars are still collapsed on the baseline at this point.
  tl.to(chartWrap, {
    autoAlpha: 1,
    duration: 0.25,
    ease: "power1.out"
  }, "chart-reveal+=0.35");

  // Bars rise from the x-axis up to their heights, one stacked bar at a time,
  // right → left. Each bar's three segments share the baseline origin, so they
  // grow together as a single column. power2.out lands them without overshoot
  // (a bar briefly exceeding its value would misread the data).
  var BAR_DUR = 0.5;
  var BAR_STAGGER = 0.06;
  barsRightToLeft.forEach(function (segments, i) {
    tl.to(segments, {
      scaleY: 1,
      duration: BAR_DUR,
      ease: "power2.out"
    }, "chart-reveal+=" + (0.55 + i * BAR_STAGGER).toFixed(3));
  });

  // Trend line + dots fade in once most bars are up. (The bars were the only
  // part you specified; folding the line in here so the chart reads complete
  // — easy to restage or animate as a draw-on if you'd prefer.)
  tl.to([chartLine].concat(chartDots), {
    autoAlpha: 1,
    duration: 0.5,
    ease: "power1.out"
  }, "chart-reveal+=1.5");

  // ---- Stage-one → stage-two flip ----
  // 1s after the chart settles, card three turns away like a 3D card (same
  // rightward flip as the center's opening beat) and vanishes at 90°. Stage-
  // two card one picks up the turn from the far side, so it reads as the back
  // of the very same card rotating into view. The dwell() places this a
  // (multiplier-scaled) second after the last chart tween, wherever it lands.
  tl.addLabel("stage-two-flip", "+=" + dwell(1));

  // Card three: rotationY 0 → 90, accelerating into the turn (power2.in).
  tl.to(cards.three, {
    rotationY: 90,
    duration: 0.65,
    ease: "power2.in"
  }, "stage-two-flip");

  // Hide right at ~90° (edge-on, invisible anyway) so the mirrored back never
  // shows — same near-instant cut used on the center's flip.
  tl.to(cards.three, {
    autoAlpha: 0,
    duration: 0.03
  }, "stage-two-flip+=0.62");

  // Card one continues the exact same turn from the opposite edge-on (-90 →
  // 0), appearing the instant card three vanishes. power2.out mirrors card
  // three's power2.in, so the two halves match speed at the edge-on seam and
  // read as one continuous 180° flip revealing the card's other side.
  if (stageTwoCardOne) {
    tl.to(stageTwoCardOne, {
      autoAlpha: 1,
      duration: 0.01,
      ease: "none"
    }, "stage-two-flip+=0.65");
    tl.to(stageTwoCardOne, {
      rotationY: 0,
      duration: 0.65,
      ease: "power2.out"
    }, "stage-two-flip+=0.65");
  }

  // ---- Send button slides in ----
  // 0.5s after card one has settled, its send button slides in from the left
  // while fading up — as if emerging from behind the card sibling to its left.
  // autoAlpha carried it as hidden + non-interactive until now.
  if (sendButton) {
    tl.addLabel("send-button-in", "+=" + dwell(0.5)); // 0.5s dwell after card one settles
    tl.to(sendButton, {
      x: 0,
      autoAlpha: 1,
      duration: 0.5,
      ease: "power3.out"
    }, "send-button-in");

    // The button adds width on the right, so nudge card one left by the same
    // beat to keep the card+button unit visually centered.
    if (stageTwoCardOne) {
      tl.to(stageTwoCardOne, {
        x: CARD_ONE_RECENTER_X,
        duration: 0.5,
        ease: "power3.out"
      }, "send-button-in");
    }
  }

  // ---- Email sent ----
  // 200ms after the button lands, the email card flies into it and shrinks to
  // nothing — the "send". The travel vector is measured at run time (button
  // center minus email-card center) so it lands dead on the button regardless
  // of the exact layout. power2.in accelerates it in, like it's being sent.
  if (emailCard && sendButton) {
    var emailToButton = function () {
      var ec = emailCard.getBoundingClientRect();
      var sb = sendButton.getBoundingClientRect();
      return {
        x: (sb.left + sb.width / 2) - (ec.left + ec.width / 2),
        y: (sb.top + sb.height / 2) - (ec.top + ec.height / 2)
      };
    };

    tl.addLabel("email-send", "+=" + dwell(0.2)); // 200ms dwell after the button arrives
    var SEND_DUR = 0.5;
    tl.to(emailCard, {
      x: function () { return emailToButton().x; },
      y: function () { return emailToButton().y; },
      scale: 0,
      duration: SEND_DUR,
      ease: "power2.in"
    }, "email-send");

    // Only after the email has finished flying into the button does the inbox
    // notification rise up from below into the center and fade in; once it's in
    // place, the inbox title fades in.
    var NOTIF_DUR = 0.6;
    var notifAt = "email-send+=" + SEND_DUR; // starts as the send completes
    if (emailNotif) {
      tl.to(emailNotif, {
        y: 0,
        autoAlpha: 1,
        duration: NOTIF_DUR,
        ease: "power3.out"
      }, notifAt);
    }
    if (inboxTitle) {
      tl.to(inboxTitle, {
        autoAlpha: 1,
        duration: 0.4,
        ease: "power1.out"
      }, notifAt); // in step with the notification
    }

    // Send button fades out as the inbox comes in.
    tl.to(sendButton, {
      autoAlpha: 0,
      duration: 0.4,
      ease: "power1.out"
    }, notifAt);
  }

  // ---- Notification "click" ----
  // 1s after the inbox settles, email-notif gets the same tactile click-pop
  // card three received (base scale 1, since the notif rests unscaled).
  if (emailNotif) {
    tl.addLabel("notif-click", "+=" + dwell(1));
    addClickPop(emailNotif, 1, "notif-click");
  }

  // ---- Notification expands into the portal ----
  // Same move card three made (via the shared builder): right after the click,
  // the notification grows to the portal's rendered footprint while its content
  // fades, then crossfades to the portal. The portal is 700x600 in Webflow but
  // has a 0.8 transform scale, so match its visual 560x480. The builder adds
  // "portal-expand" and "portal-in" labels.
  if (emailNotif) {
    var PORTAL_SCALE = 0.8;
    addExpandReplace("portal", emailNotif, 700 * PORTAL_SCALE, 600 * PORTAL_SCALE, portal);

    // Notif-specific extra: the inbox title fades out as the card grows.
    if (inboxTitle) {
      tl.to(inboxTitle, {
        autoAlpha: 0,
        duration: 0.3,
        ease: "power1.out"
      }, "portal-expand");
    }
  }

  // ---- Portal submit arrow ----
  // 200ms after the portal is up, a small arrow in its submit button slides in
  // from the left and fades up — a subtle finishing touch during the dwell.
  if (portalArrow) {
    tl.to(portalArrow, {
      x: 0,
      autoAlpha: 1,
      duration: 0.4,
      ease: "power2.out"
    }, "portal-in+=" + dwell(0.2));
  }

  // ---- Portal flips out → straight into the next loop ----
  // 1.5s on the portal (measured from when it appeared, so the arrow lives
  // inside that dwell), then it turns to the right (rotationY 0 → 90) and
  // leaves at 90° — the same 3D exit flip used elsewhere. There's no end dwell:
  // the timeline loops immediately, so the portal turning away at +90 hands off
  // to the center turning in from -90 at the top, reading as one continuous
  // flip across the loop seam (power2.in → power2.out match speed at edge-on).
  if (portal) {
    tl.addLabel("portal-flip", "portal-in+=" + dwell(1.5)); // 1.5s dwell on the portal
    tl.to(portal, {
      rotationY: 90,
      duration: 0.65,
      ease: "power2.in"
    }, "portal-flip");
    // Leave at ~90° (edge-on) — near-instant hide before the back would show.
    tl.to(portal, {
      autoAlpha: 0,
      duration: 0.03
    }, "portal-flip+=0.62");
  }

  // ================= BRIDGE INTO STAGE THREE =================
  // The story restarts: the exact intro replays (center flips in — picking up
  // seamlessly from the portal turning away — cards pop + count, float, then
  // the exit fade), but this time card FOUR is kept and glides to center,
  // opening a parallel story. Everything is off-screen at this instant, so
  // the baseline reset is invisible.
  tl.addLabel("s3-reset");
  tl.call(resetIntroState, null, "s3-reset");

  addIntro("s3");
  addExitKeeping("four", "s3");
  addFocusGlide("four", "s3");

  // Stage three mirrors stage one on card four: the same click, then an expand
  // into the forecast card (500x400) with its content fading, crossfading to
  // stage-three=forecast — all via the shared builders.
  var s3ClickAt = "s3-focus+=" + (0.8 + dwell(0.5)); // 0.8s glide + 0.5s hold
  addClickPop(cards.four, FOCUS_SCALE, s3ClickAt);
  addExpandReplace("s3-forecast", cards.four, 500, 400, forecast);

  // Once forecast is in, the donut draws on clockwise from the top. A single
  // eased progress (0→1) is mapped to a fill fraction of the whole ring and
  // painted across all segments each frame — so the ease-in applies to the
  // entire sweep (slow start, fast finish) rather than resetting per segment.
  if (forecastDonut) {
    var FILL_T = 0.55; // fast sweep
    var fillProg = { p: 0 };
    var paintDonut = function () {
      var f = fillProg.p; // fraction of the full ring filled, clockwise
      forecastDonut.segs.forEach(function (s) {
        var filled = Math.min(Math.max(f - s.start, 0), s.frac); // 0..frac
        s.el.style.strokeDasharray = (filled * forecastDonut.C) + " " + forecastDonut.C;
      });
    };
    tl.to(fillProg, {
      p: 1,
      duration: FILL_T,
      ease: "power2.in", // slow → fast across the whole chart
      onUpdate: paintDonut
    }, "s3-forecast-in");
  }

  // Hold on the finished forecast so the chart's fill reads before the loop.
  // Scaled by DWELL_MULT like every other dwell (currently 0.8 → ~0.8s).
  tl.to({}, { duration: dwell(1) });

  // Stage three continues from here (label: "s3-forecast-in") — the forecast is
  // up and the donut has drawn in. Until it's built out further, the timeline
  // loops here; onRepeat's reset makes that seam clean.

  // ---- Pause when off-screen (no ScrollTrigger dependency) ----
  // Observes the cards' shared parent; plays on first intersection,
  // so the HERO starts animating on page load as soon as it's visible.
  var scope = center.parentElement || center;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      entry.isIntersecting ? tl.play() : tl.pause();
    });
  }, { threshold: 0 });
  io.observe(scope);

  // ---- Debug: skip straight to stage three ----
  // Seeking alone would leave earlier tweens holding their end-states (e.g.
  // card three stuck at chart size), so we seek to the stage-three intro, run
  // the same baseline reset the loop uses to scrub the scene clean, then play
  // on from there.
  var skipLink = document.querySelector('[all-stages="skip-link"]');
  if (skipLink) {
    skipLink.addEventListener("click", function (e) {
      e.preventDefault();
      tl.pause();
      tl.seek("s3-center-intro");
      resetIntroState();
      tl.play();
    });
  }
  }

  // ---- Bootstrap -------------------------------------------------------
  // An external file can execute before or after DOMContentLoaded, and
  // before or after Webflow has injected GSAP. So: make sure the DOM is
  // parsed, then poll briefly for window.gsap, and init exactly once when
  // both are ready. (Inline, DOMContentLoaded alone was enough; external,
  // it isn't — the handler can be attached after the event already fired.)
  function boot() {
    var tries = 0;
    (function waitForGsap() {
      if (window.gsap) { initHero(); return; }
      if (++tries > 100) { // ~5s at 50ms, then give up quietly
        console.warn("[hero-anim] GSAP not found — enable GSAP in Webflow Site Settings -> Custom Code.");
        return;
      }
      setTimeout(waitForGsap, 50);
    })();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
