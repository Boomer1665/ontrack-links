// Reads the recipe (or saved meal, "k":"meal") from the link's #fragment (never sent to the
// server) and hands it to the app.
(function () {
  "use strict";
  var MAX = 300000;
  var params = new URLSearchParams(location.hash.slice(1));
  var data = params.get("r") || "";
  var el = function (id) { return document.getElementById(id); };

  function fail(message) {
    el("error").textContent = message;
    el("error").hidden = false;
    el("help").hidden = true;
  }

  if (!data) { fail("This link doesn’t contain a recipe or meal."); return; }
  if (data.length > MAX || !/^[A-Za-z0-9_-]+$/.test(data)) { fail("This link is damaged."); return; }

  var recipe;
  try {
    var b64 = data.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    recipe = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch (e) { fail("This link is damaged."); return; }

  if (!recipe || typeof recipe.name !== "string" || !Array.isArray(recipe.items) ||
      typeof recipe.servings !== "number" || !(recipe.servings > 0)) {
    fail("This link is damaged."); return;
  }

  var isMeal = recipe.k === "meal";
  var name = recipe.name.trim().slice(0, 100);
  el("name").textContent = name;       // textContent: never interpreted as HTML
  document.title = name + (isMeal ? " · OnTrack meal" : " · OnTrack recipe");
  if (isMeal) {
    el("eyebrow").textContent = "Shared meal";
    el("help").textContent = "Opens OnTrack, where you can save the meal and log it in one tap.";
    el("foot").textContent = "The meal is stored in this link only. This page doesn’t send it anywhere.";
  }

  var kcal = 0;
  recipe.items.forEach(function (it) {
    if (it && typeof it.e === "number" && typeof it.s === "number") kcal += it.e * it.s;
  });
  if (isMeal) {
    var foods = recipe.items.length + (recipe.items.length === 1 ? " food" : " foods");
    var total = Math.round(kcal);
    el("summary").textContent = foods + (isFinite(total) && total > 0 ? " · about " + total.toLocaleString("en-AU") + " kcal" : "");
    var link = el("open");
    link.href = "ontrack://recipe?r=" + data;
    link.hidden = false;
    return;
  }
  var perServe = Math.round(kcal / recipe.servings);
  var serves = recipe.servings === 1 ? "1 serve" : recipe.servings + " serves";
  var count = recipe.items.length + (recipe.items.length === 1 ? " ingredient" : " ingredients");
  el("summary").textContent = "Makes " + serves + " · " + count +
    (isFinite(perServe) && perServe > 0 ? " · about " + perServe.toLocaleString("en-AU") + " kcal a serve" : "");

  var open = el("open");
  open.href = "ontrack://recipe?r=" + data;
  open.hidden = false;
})();
