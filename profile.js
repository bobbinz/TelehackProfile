///////////////////////////////
// SMPTE BACKGROUND

var PATH_CSSFile = "https://bobbinz.github.io/TelehackProfile/smpte.css";

var objLinkElement = document.createElement("link");
objLinkElement.setAttribute("rel", "stylesheet");
objLinkElement.setAttribute("type", "text/css");
objLinkElement.setAttribute("href", PATH_CSSFile);

document.getElementsByTagName("head")[0].appendChild(objLinkElement);

var objElement;

objElement = document.createElement('div');
objElement.id = "static";
objElement.className = 'static';
document.getElementsByTagName("body")[0].appendChild(objElement);

objElement = document.createElement('div');
objElement.id = "scan";
objElement.className = 'scan';
document.getElementsByTagName("body")[0].appendChild(objElement);

///////////////////////////////
// LIGHTS CONFIG

var PATH_CSSFile = "https://bobbinz.github.io/TelehackProfile/xmas.css";
var BULB_SPACING = 42;
var SWAY_EVERY = 8;
var BASE_TOP = 14;
var SWAY_AMOUNT = 8;
var REPAIR_DELAY_MS = 30000;

var BULB_COLORS = ["bulb-red", "bulb-green", "bulb-blue", "bulb-yellow"];
var HEX_MAP = {
	"bulb-red": "#ff3b3b",
	"bulb-green": "#2ecc71",
	"bulb-blue": "#3498db",
	"bulb-yellow": "#f1c40f"
};

///////////////////////////////
// SNOW CONFIG

var SNOW_FLAKE_COUNT = 36;
var SNOW_SYMBOLS = ["*", "•", "❄"];
var SNOW_MIN_SIZE_PX = 10;
var SNOW_MAX_SIZE_PX = 20;
var SNOW_MIN_DURATION_S = 7;
var SNOW_MAX_DURATION_S = 15;

///////////////////////////////
// DECEMBER CHECK & STYLESHEET

var IsDecember = (new Date().getMonth() === 11);

if (IsDecember) {
	var objLinkElement = document.createElement("link");
	objLinkElement.setAttribute("rel", "stylesheet");
	objLinkElement.setAttribute("type", "text/css");
	objLinkElement.setAttribute("href", PATH_CSSFile);

	document.getElementsByTagName("head")[0].appendChild(objLinkElement);
}

///////////////////////////////
// LIGHTS CODE

var audioCtx = null;
var hasClicked = false;

function MarkClicked() {
	hasClicked = true;
}

window.addEventListener("pointerdown", MarkClicked, { passive: true });
window.addEventListener("click", MarkClicked, { passive: true });

function EnsureAudio() {
	var AudioContextClass = window.AudioContext || window.webkitAudioContext;
	if (!AudioContextClass) {f
		return null;
	}

	if (!audioCtx) {
		audioCtx = new AudioContextClass();
	}

	if (audioCtx.state === "suspended" && typeof audioCtx.resume === "function") {
		try {
			audioCtx.resume();
		} catch (e) {}
	}

	return audioCtx;
}

function PlaySmashSound() {
	var ctx = EnsureAudio();
	if (!ctx || ctx.state !== "running") {
		return;
	}

	var bufferSize = Math.floor(ctx.sampleRate * 0.12);
	var buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
	var data = buffer.getChannelData(0);

	for (var i = 0; i < bufferSize; i++) {
		data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.02));
	}

	var noise = ctx.createBufferSource();
	noise.buffer = buffer;

	var filter = ctx.createBiquadFilter();
	filter.type = "highpass";
	filter.frequency.value = 1800;

	noise.connect(filter);
	filter.connect(ctx.destination);
	noise.start();
}

function SpawnShards(x, y, colorClass) {
	var hex = HEX_MAP[colorClass] || "#ffffff";
	var body = document.getElementsByTagName("body")[0];

	for (var i = 0; i < 8; i++) {
		var shard = document.createElement("div");
		shard.className = "glass-shard";
		shard.style.backgroundColor = hex;
		shard.style.left = x + "px";
		shard.style.top = y + "px";
		body.appendChild(shard);

		(function(shardEl, startX, startY) {
			var angle = Math.random() * Math.PI * 2;
			var velocity = 2 + Math.random() * 4;
			var vx = Math.cos(angle) * velocity;
			var vy = Math.sin(angle) * velocity - 2;
			var posX = startX;
			var posY = startY;
			var opacity = 1;

			function AnimateShard() {
				vy += 0.35;
				posX += vx;
				posY += vy;
				opacity -= 0.03;

				shardEl.style.transform = "translate(" + (posX - startX) + "px, " + (posY - startY) + "px) rotate(" + (posX * 3) + "deg)";
				shardEl.style.opacity = Math.max(0, opacity);

				if (opacity > 0) {
					requestAnimationFrame(AnimateShard);
				} else {
					shardEl.remove();
				}
			}

			requestAnimationFrame(AnimateShard);
		})(shard, x, y);
	}
}

function SpawnImpactEffects(x, y) {
	var body = document.getElementsByTagName("body")[0];

	var spark = document.createElement("div");
	spark.className = "bulb-spark";
	spark.style.left = x + "px";
	spark.style.top = y + "px";
	body.appendChild(spark);
	setTimeout(function() {
		spark.remove();
	}, 220);

	for (var i = 0; i < 2; i++) {
		var smoke = document.createElement("div");
		var drift = (Math.random() * 24 - 12).toFixed(1);
		smoke.className = "bulb-smoke";
		smoke.style.left = (x + (i === 0 ? -3 : 3)) + "px";
		smoke.style.top = (y - 2) + "px";
		smoke.style.setProperty("--smoke-drift", drift + "px");
		body.appendChild(smoke);

		(function(smokeEl) {
			setTimeout(function() {
				smokeEl.remove();
			}, 900);
		})(smoke);
	}
}

function WireBulb(bulb, colorClass) {
	var armed = false;
	var repairTimer = null;

	setTimeout(function() {
		armed = true;
	}, 250);

	function RepairBulb() {
		clearTimeout(repairTimer);
		repairTimer = null;
		bulb.classList.remove("broken");
	}

	function SmashBulb() {
		if (bulb.classList.contains("broken")) {
			return;
		}

		bulb.classList.add("broken");
		clearTimeout(repairTimer);
		repairTimer = setTimeout(RepairBulb, REPAIR_DELAY_MS);

		var rect = bulb.getBoundingClientRect();
		var centerX = rect.left + rect.width / 2;
		var centerY = rect.top + rect.height / 2;

		PlaySmashSound();
		SpawnImpactEffects(centerX, centerY);
		SpawnShards(centerX, centerY, colorClass);
	}

	bulb.addEventListener("click", function() {
		hasClicked = true;
		SmashBulb();
	});

	bulb.addEventListener("pointerenter", function(e) {
		if (armed && hasClicked && e.pointerType === "mouse") {
			SmashBulb();
		}
	});
}

function BuildWireSvg(count) {
	var svgNS = "http://www.w3.org/2000/svg";
	var svg = document.createElementNS(svgNS, "svg");
	svg.setAttribute("class", "xmas-wire-svg");
	svg.setAttribute("width", "100%");
	svg.setAttribute("height", (BASE_TOP + SWAY_AMOUNT + 28) + "");
	svg.style.position = "absolute";
	svg.style.top = "0";
	svg.style.left = "0";
	svg.style.pointerEvents = "none";
	svg.style.overflow = "visible";

	var samplesPerCycle = 24;
	var totalCycles = Math.ceil(count / SWAY_EVERY);
	var d = "";

	for (var c = 0; c < totalCycles; c++) {
		var startIndex = c * SWAY_EVERY;
		var endIndex = Math.min(startIndex + SWAY_EVERY, count - 1);

		for (var s = 0; s <= samplesPerCycle; s++) {
			var t = s / samplesPerCycle;
			var bulbPos = startIndex + t * (endIndex - startIndex);
			var x = bulbPos * BULB_SPACING + 22;
			var y = BASE_TOP + Math.sin(t * Math.PI * 2) * SWAY_AMOUNT - 2;

			d += (s === 0 && c === 0 ? "M " : " L ") + x.toFixed(1) + " " + y.toFixed(1);
		}
	}

	if (d) {
		var path = document.createElementNS(svgNS, "path");
		path.setAttribute("d", d);
		path.setAttribute("fill", "none");
		path.setAttribute("stroke", "#333");
		path.setAttribute("stroke-width", "2");
		svg.appendChild(path);
	}

	return svg;
}

function InitXmasLights() {
	if (!IsDecember) {
		return;
	}

	var body = document.getElementsByTagName("body")[0];
	if (!body || document.getElementById("xmas-lights-container")) {
		return;
	}

	var objElement = document.createElement("div");
	objElement.id = "xmas-lights-container";
	body.appendChild(objElement);

	InitSnow();

	var count = Math.max(1, Math.floor(window.innerWidth / BULB_SPACING));
	objElement.appendChild(BuildWireSvg(count));

	for (var i = 0; i < count; i++) {
		var bulb = document.createElement("div");
		var colorClass = BULB_COLORS[i % BULB_COLORS.length];
		var cycleIndex = i % SWAY_EVERY;
		var cycleProgress = cycleIndex / SWAY_EVERY;
		var swayOffset = Math.sin(cycleProgress * Math.PI * 2) * SWAY_AMOUNT;

		bulb.className = "xmas-bulb " + colorClass;
		bulb.style.left = (i * BULB_SPACING + 15) + "px";
		bulb.style.top = Math.round(BASE_TOP + swayOffset) + "px";
		bulb.style.animationDelay = (Math.random() * 2).toFixed(2) + "s";
		bulb.style.animationDuration = (1.4 + Math.random() * 1.2).toFixed(2) + "s";

		WireBulb(bulb, colorClass);
		objElement.appendChild(bulb);
	}
}

if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", InitXmasLights, { once: true });
} else {
	InitXmasLights();
}

///////////////////////////////
// SNOW CODE

function EnsureSnowContainer() {
	var body = document.getElementsByTagName("body")[0];
	var snowContainer = document.getElementById("xmas-snow-container");

	if (!snowContainer && body) {
		snowContainer = document.createElement("div");
		snowContainer.id = "xmas-snow-container";
		body.appendChild(snowContainer);
	}

	return snowContainer;
}

function CreateSnowflake(index, total) {
	var flake = document.createElement("div");
	var size = Math.round(SNOW_MIN_SIZE_PX + Math.random() * (SNOW_MAX_SIZE_PX - SNOW_MIN_SIZE_PX));
	var duration = (SNOW_MIN_DURATION_S + Math.random() * (SNOW_MAX_DURATION_S - SNOW_MIN_DURATION_S)).toFixed(2);
	var delay = (-Math.random() * parseFloat(duration)).toFixed(2);
	var drift = ((Math.random() * 60) - 30).toFixed(1) + "px";
	var leftPercent = (((index + Math.random() * 0.8) / total) * 100).toFixed(2);
	var symbol = SNOW_SYMBOLS[index % SNOW_SYMBOLS.length];

	flake.className = "xmas-snowflake";
	flake.textContent = symbol;
	flake.style.left = leftPercent + "%";
	flake.style.fontSize = size + "px";
	flake.style.opacity = (0.45 + Math.random() * 0.5).toFixed(2);
	flake.style.setProperty("--snow-drift", drift);
	flake.style.animationDuration = duration + "s";
	flake.style.animationDelay = delay + "s";

	return flake;
}

function InitSnow() {
	if (!IsDecember) {
		return;
	}

	var snowContainer = EnsureSnowContainer();
	if (!snowContainer || snowContainer.querySelector(".xmas-snowflake")) {
		return;
	}

	for (var i = 0; i < SNOW_FLAKE_COUNT; i++) {
		snowContainer.appendChild(CreateSnowflake(i, SNOW_FLAKE_COUNT));
	}
}
