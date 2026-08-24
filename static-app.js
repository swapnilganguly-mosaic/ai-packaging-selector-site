const taxonomy = {
  "BOTTLE/PACK": {
    "PACK FORMAT": ["RIGID", "FLEXIBLE"],
    "PACK TYPE": ["Bottle", "Jar", "Flexible", "Thermo Form", "Tube", "Tottle", "Can", "Capsule"],
    "PACK MOC": ["PET", "PP", "HDPE", "Glass", "PET G", "LamiTube", "Co-Ex Tube", "Tin", "Aluminium", "R-PET", "R-HDPE", "Paper Based", "PVC", "Soft Gel", "Hard Gel", "Multilayer"],
    "PACK SHAPE": ["Round", "Oval", "Square/ Rectangle", "Round profiled", "Oval Profiled", "Square Profiled", "Profiled", "Hexagonal Profiled"],
    "PACK APPEARANCE": ["Opaque", "Transparent", "3 side sealed", "Stand UP Pouch", "2 side seal + centre seal", "Tinted", "Frosted", "Gusseted Pouch", "Spouted Pouch"],
    "PACK FINISH": ["Gloss", "Matt", "Textured"],
    "PACK EFFECT": ["Metallic", "Pearlescent", "Coating", "Golden", "UV Metallization", "Soft Touch", "Embossing", "Debossing"]
  },
  "CAPS & CLOSURES": {
    "DISPENSING SYSTEM": ["Screw On + Flip Top Cap", "Screw On Cap + Plug", "Screw On Cap", "Screw On + Applicator", "Snap Fit + Flip Top", "Snap Fit + Applicator", "Lotion Pump", "Serum Pump", "Spray Pump", "Closed Top", "Spout Cap", "Lug cap", "Disc top cap", "2 orifice Pump", "Twist & Turn Cap", "Screw On Cap with Lid", "Face Applicator", "Foam Pump", "Foam Applicator", "Flip Spout Cap", "Aerosol Valve + Actuator", "Aerosol Valve + Spray through Cap", "Airless Pump", "Dropper"],
    "CAP MOC": ["PP", "Metal", "HDPE", "Cork", "PS", "SAN"],
    "CAP COLOR": ["Opaque", "Metallic MB", "Transparent", "Transluscent", "Opaque Bi-injection", "Transluscent Bi-injection", "Transluscent + Opaque"],
    "CAP FINISH 1": ["Metal Sleeve", "UV Metalisation", "Gloss", "Matt", "Hydrographic Printing/ Neck Sleeve", "Matt + Gloss"],
    "CAP EMBELLISHMENT 1": ["Pad Printing", "Foil Stamping", "Laser Etching", "Knurling / Grips", "RO Caps", "Wooden/ Marble Finish", "Metallic Finish", "Marble Finish", "Metallic Matt Finish", "Matt Finish", "Bi-Color", "Emboss/Deboss"]
  },
  "SECONDARY PACKAGING": {
    "EMBELLISHMENT": ["Spot UV", "Foil stamping", "Shimmering", "Holographic", "3D effect", "Emboss", "Deboss", "Spot Raised UV", "Textured UV"],
    "FINISH": ["Gloss Varnish/ Lamination", "Matt Varnish/ Lamination", "Textured", "Metallic/ Pearlescent", "Matt + Gloss", "Screen Printing", "Soft Touch Lamination"],
    "PACK SHAPE": ["4 Panel Carton", "Profile Carton", "Clamshel Blister", "Backercard Blister", "Center seal Flow wrap", "Gusseted Flow wrap", "Round Cannister", "Shaped Cannister", "Round"],
    "MOC": ["Paperboard", "APET", "PP", "PET", "PVC", "Plastic Laminate", "Paper Laminate", "Cloth Fibre", "Tin"],
    "PACK TYPE": ["Mono Carton", "Blister Pack", "Flow wrap / Pouch", "Cloth Bag", "Gift Box", "Cannister", "Tin Container", "Banding", "Shrink wrap", "Jar", "PP Carton"]
  },
  "DECORATION": {
    "PROCESS": ["Pressure Sensitive Label", "Shrink Sleeve", "Screen Printing", "In mould Label", "Pad Printing", "Dry Offset Printing", "Screen Printing + Label", "Heat Transfer Label", "Strip Gum Label"],
    "PLACEMENT": ["Full Body", "Front & Back", "Wrap-Around", "3 Side Labeling", "4 Side Labeling", "Booklet Label"],
    "LABEL SHAPE": ["Square", "Rectangular", "Profiled", "Oval", "Round"],
    "TYPE": ["Transparent", "Opaque", "Transparent + Opaque", "Tinted"],
    "MOC": ["PET", "PP", "PE/ Flexiprint", "PVC", "Paper", "Metallized paper", "Met PET", "Hybrid"],
    "FINISH": ["Gloss Varnish/ Lamination", "Matt Varnish/ Lamination", "Textured", "Metallic/ Pearlescent", "Matt + Gloss", "Screen Printing", "Soft Touch Lamination"],
    "EMBELLISHMENT": ["Spot UV", "Foil stamping", "Shimmering", "Holographic", "3D effect", "Emboss", "Deboss", "Spot Raised UV", "Textured UV"]
  }
};

const packTypeRouting = {
  Bottle: "Personal care Bottles",
  Jar: "Personal care Jars",
  Flexible: "Flexible packs",
  "Thermo Form": "Thermo Form packs",
  Tube: "Tube library",
  Tottle: "Tottle library",
  Can: "Can library",
  Capsule: "Capsule library"
};

const users = [
  { id: "u_admin", name: "Packaging Admin", email: "admin@packaging.local", role: "admin" },
  { id: "u_sourcer", name: "Innovation Sourcer", email: "sourcer@packaging.local", role: "sourcer" },
  { id: "u_viewer", name: "Read Only Viewer", email: "viewer@packaging.local", role: "viewer" }
];

const permissions = {
  admin: ["brief:create", "audit:read"],
  sourcer: ["brief:create", "audit:read"],
  viewer: ["audit:read"]
};

const regions = ["India", "China", "SEA"];
const multiSelectGroups = new Set([
  "PACK MOC",
  "PACK APPEARANCE",
  "PACK EFFECT",
  "DISPENSING SYSTEM",
  "CAP MOC",
  "CAP COLOR",
  "EMBELLISHMENT",
  "FINISH",
  "MOC",
  "PROCESS",
  "PLACEMENT",
  "TYPE"
]);
const sustainableMocs = new Set(["R-PET", "R-HDPE", "Paper Based"]);
const auditKey = "ai-packaging-selector.audit-events";
const scoreWeights = {
  material: 30,
  size: 25,
  neck: 15,
  moq: 12,
  leadTime: 10,
  colour: 5,
  cost: 3
};
const closestPerWebsiteLimit = 3;
let libraryOptions = [];
let libraryReady = false;
let latestLibraryMatches = [];
let latestWebMatches = [];
let latestMockupMatches = [];
let playbookAssets = {};
let mockupModelObjectUrl = null;

const state = {
  selected: createInitialSelectState(),
  context: {
    brand: "Little Joys",
    projectName: "Kids multivitamin gummy",
    requester: "s.ganguly",
    neededBy: "2026-07-15",
    productType: "gummy"
  },
  numeric: {
    fillValue: 50,
    fillUnit: "ml",
    neckSizeMm: 24,
    targetUnitCostInr: null,
    maxMoq: 10000,
    maxLeadTimeDays: 30,
    preferredRegions: ["India"],
    requireSustainableMoc: false
  },
  openSections: {
    "BOTTLE/PACK": true,
    "CAPS & CLOSURES": true,
    "SECONDARY PACKAGING": false,
    DECORATION: false
  },
  userId: "u_sourcer"
};

state.selected["BOTTLE/PACK"]["PACK TYPE"] = ["Bottle"];
state.selected["BOTTLE/PACK"]["PACK MOC"] = ["PET"];
state.selected["BOTTLE/PACK"]["PACK FORMAT"] = ["RIGID"];
state.selected["CAPS & CLOSURES"]["DISPENSING SYSTEM"] = ["Screw On Cap"];
state.selected["CAPS & CLOSURES"]["CAP MOC"] = ["PP"];

function createInitialSelectState() {
  return Object.fromEntries(
    Object.entries(taxonomy).map(([section, groups]) => [
      section,
      Object.fromEntries(Object.keys(groups).map((group) => [group, []]))
    ])
  );
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function playbookMeta(section, group, option) {
  return playbookAssets?.items?.[section]?.[group]?.[option] || null;
}

function can(user, permission) {
  return permissions[user.role].includes(permission);
}

function getUser() {
  return users.find((user) => user.id === state.userId) || users[1];
}

function readNumber(id, nullable = false) {
  const value = document.getElementById(id).value.trim();
  if (nullable && value === "") return null;
  return Number(value);
}

function syncNumericFromDom() {
  state.numeric.fillValue = readNumber("fillValue");
  state.numeric.fillUnit = document.getElementById("fillUnit").value;
  state.numeric.neckSizeMm = readNumber("neckSizeMm", true);
  state.numeric.targetUnitCostInr = readNumber("targetUnitCostInr", true);
  state.numeric.maxMoq = readNumber("maxMoq");
  state.numeric.maxLeadTimeDays = readNumber("maxLeadTimeDays");
  state.numeric.requireSustainableMoc = document.getElementById("requireSustainableMoc").checked;
}

function syncContextFromDom() {
  state.context.brand = document.getElementById("brand").value;
  state.context.projectName = document.getElementById("projectName").value.trim();
  state.context.requester = document.getElementById("requester").value.trim();
  state.context.neededBy = document.getElementById("neededBy").value;
  state.context.productType = document.getElementById("productType").value;
}

function resolveCategory(packType) {
  return packTypeRouting[packType] || "Unmapped library category";
}

function compactSection(section, keys) {
  return keys.reduce((acc, key) => {
    const values = state.selected[section][key] || [];
    if (values.length) acc[key] = values;
    return acc;
  }, {});
}

function buildBrief() {
  const packType = state.selected["BOTTLE/PACK"]["PACK TYPE"][0] || "";
  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    createdBy: getUser().email,
    context: {
      ...state.context,
      foodContactRequired: ["gummy", "capsule", "tablet", "powder", "liquid"].includes(state.context.productType),
      barrierDefaults: state.context.productType === "gummy" ? ["moisture", "oxygen", "food-contact"] : ["product-compatible"]
    },
    hardFilters: {
      packType,
      category: resolveCategory(packType),
      preferredRegions: state.numeric.preferredRegions
    },
    scoredCriteria: {
      packMoc: state.selected["BOTTLE/PACK"]["PACK MOC"],
      fillVolume: {
        value: state.numeric.fillValue,
        unit: state.numeric.fillUnit
      },
      neckSizeMm: state.numeric.neckSizeMm,
      targetUnitCostInr: state.numeric.targetUnitCostInr,
      maxMoq: state.numeric.maxMoq,
      maxLeadTimeDays: state.numeric.maxLeadTimeDays,
      colours: [
        ...state.selected["CAPS & CLOSURES"]["CAP COLOR"],
        ...state.selected["BOTTLE/PACK"]["PACK APPEARANCE"].filter((value) =>
          ["Opaque", "Transparent", "Tinted", "Frosted"].includes(value)
        )
      ],
      capMoc: state.selected["CAPS & CLOSURES"]["CAP MOC"],
      capColor: state.selected["CAPS & CLOSURES"]["CAP COLOR"],
      sustainabilityRequired: state.numeric.requireSustainableMoc
    },
    passThrough: {
      bottlePack: compactSection("BOTTLE/PACK", [
        "PACK FORMAT",
        "PACK SHAPE",
        "PACK APPEARANCE",
        "PACK FINISH",
        "PACK EFFECT"
      ]),
      capsAndClosures: compactSection("CAPS & CLOSURES", [
        "DISPENSING SYSTEM",
        "CAP FINISH 1",
        "CAP EMBELLISHMENT 1"
      ]),
      secondaryPackaging: compactSection("SECONDARY PACKAGING", Object.keys(taxonomy["SECONDARY PACKAGING"])),
      decoration: compactSection("DECORATION", Object.keys(taxonomy.DECORATION))
    }
  };
}

function evaluateGuardrails() {
  const hits = [];
  const packType = state.selected["BOTTLE/PACK"]["PACK TYPE"][0];
  const packMoc = state.selected["BOTTLE/PACK"]["PACK MOC"];
  const dispensing = state.selected["CAPS & CLOSURES"]["DISPENSING SYSTEM"];

  if (!packType) {
    hits.push(["critical", "Pack type required", "Select a Pack Type so Phase 2 can route the library category."]);
  }
  if (state.numeric.fillValue <= 0) {
    hits.push(["critical", "Fill volume required", "Fill volume must be greater than zero."]);
  }
  if (state.numeric.maxMoq <= 0) {
    hits.push(["critical", "MOQ threshold required", "Maximum acceptable MOQ must be greater than zero."]);
  }
  if (state.numeric.maxLeadTimeDays <= 0) {
    hits.push(["critical", "Lead time threshold required", "Maximum acceptable lead time must be greater than zero."]);
  }
  if (!state.context.projectName) {
    hits.push(["critical", "Project name required", "Add a project name before submitting the brief."]);
  }
  if (!state.context.requester) {
    hits.push(["critical", "Requester required", "Add the requester's username or email before submitting the brief."]);
  }
  if (packMoc.includes("Glass") && dispensing.includes("Airless Pump")) {
    hits.push(["warning", "Glass plus airless pump is unusual", "Glass packs generally need validation before pairing with an airless pump closure."]);
  }
  if (packType === "Jar" && state.numeric.fillUnit === "ml" && state.numeric.fillValue < 10) {
    hits.push(["warning", "Jar fill volume looks low", "Very small jar volumes may return low-confidence matches."]);
  }
  if (state.numeric.neckSizeMm !== null && state.numeric.neckSizeMm < 10) {
    hits.push(["warning", "Neck size looks narrow", "Neck sizes below 10 mm are rare in the current library."]);
  }
  if (
    state.numeric.requireSustainableMoc &&
    packMoc.length > 0 &&
    packMoc.every((moc) => !sustainableMocs.has(moc))
  ) {
    hits.push(["warning", "Sustainable MOC requested", "Add R-PET, R-HDPE, or Paper Based to make the requirement matchable."]);
  }

  return hits.map(([severity, title, message], index) => ({
    id: `${severity}-${index}`,
    severity,
    title,
    message
  }));
}

function getAuditEvents() {
  try {
    return JSON.parse(localStorage.getItem(auditKey) || "[]");
  } catch {
    return [];
  }
}

function writeAuditEvent(brief) {
  const event = {
    id: crypto.randomUUID(),
    type: "brief.submitted",
    user: getUser(),
    timestamp: new Date().toISOString(),
    payload: brief
  };
  localStorage.setItem(auditKey, JSON.stringify([event, ...getAuditEvents()].slice(0, 20)));
}

async function loadLibraryOptions() {
  const status = document.getElementById("library-status");
  try {
    let payload;
    try {
      const response = await fetch("./api/library", { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      payload = await response.json();
    } catch {
      const response = await fetch("./data/packaging-options.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      payload = await response.json();
      payload.library_source = { mode: "static-file", label: "Local static library" };
    }
    libraryOptions = payload.options || [];
    libraryReady = true;
    const source = payload.library_source || {};
    const suffix = source.mode === "live"
      ? "from the team shared sheet."
      : source.mode === "bundled-fallback"
        ? "from the bundled fallback; live sheet needs attention."
        : "from the bundled library.";
    status.textContent = `${libraryOptions.length.toLocaleString()} normalized internal rows loaded ${suffix}`;
  } catch (error) {
    libraryReady = false;
    status.textContent = "Internal library data is not loaded. Run the ingest script and serve over localhost.";
  }
}

async function loadPlaybookAssets() {
  try {
    const response = await fetch("./data/playbook-assets.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    playbookAssets = await response.json();
  } catch {
    playbookAssets = {};
  }
}

function roundScore(value) {
  return Math.round(value * 10) / 10;
}

function overlap(left, right) {
  const normalized = new Set(left.map((item) => String(item).toLowerCase()));
  return right.some((item) => normalized.has(String(item).toLowerCase()));
}

function candidateSize(option) {
  if (option.size_value && option.size_unit) return { value: option.size_value, unit: option.size_unit, label: "size" };
  if (option.ofc_value && option.ofc_unit) return { value: option.ofc_value, unit: option.ofc_unit, label: "OFC" };
  return null;
}

function requestedFill(brief) {
  const fill = brief?.scoredCriteria?.fillVolume;
  if (!fill?.value || !fill?.unit) return null;
  return fill;
}

function sizeDistance(match, brief) {
  const requested = requestedFill(brief);
  const size = candidateSize(match);
  if (!requested || !size || size.unit !== requested.unit) {
    return { comparable: false, absolute: Number.POSITIVE_INFINITY, ratio: Number.POSITIVE_INFINITY };
  }
  const absolute = Math.abs(Number(size.value) - Number(requested.value));
  return {
    comparable: true,
    absolute,
    ratio: requested.value ? absolute / requested.value : Number.POSITIVE_INFINITY,
  };
}

function isReasonableSizeMatch(match, brief) {
  const requested = requestedFill(brief);
  const distance = sizeDistance(match, brief);
  if (!requested || !distance.comparable) return false;
  const maxAbsoluteDelta = Math.max(25, requested.value * 1.5);
  return distance.absolute <= maxAbsoluteDelta;
}

function sortByClosestSize(matches, brief) {
  return [...matches].sort((a, b) => {
    const left = sizeDistance(a, brief);
    const right = sizeDistance(b, brief);
    if (left.comparable !== right.comparable) return left.comparable ? -1 : 1;
    if (left.absolute !== right.absolute) return left.absolute - right.absolute;
    return b.score - a.score || a.supplier_name.localeCompare(b.supplier_name) || a.id.localeCompare(b.id);
  });
}

function filterReasonableSizeMatches(matches, brief) {
  const reasonable = matches.filter((match) => isReasonableSizeMatch(match, brief));
  if (reasonable.length) return matches.filter((match) => isReasonableSizeMatch(match, brief));
  return matches;
}

function sourceKey(match) {
  return match.source_sheet || match.source || match.origin || "Unknown source";
}

function closestMatchesBySource(matches, brief, maxPerSource = closestPerWebsiteLimit) {
  const grouped = new Map();
  matches.forEach((match) => {
    const key = sourceKey(match);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(match);
  });

  const shortlisted = [];
  grouped.forEach((sourceMatches) => {
    const comparable = sourceMatches.filter((match) => sizeDistance(match, brief).comparable);
    const reasonable = comparable.filter((match) => isReasonableSizeMatch(match, brief));
    const pool = reasonable.length ? reasonable : comparable.length ? [] : sourceMatches;
    shortlisted.push(...sortByClosestSize(pool, brief).slice(0, maxPerSource));
  });
  return shortlisted.sort((a, b) => b.score - a.score || a.supplier_name.localeCompare(b.supplier_name) || a.id.localeCompare(b.id));
}

function scoreOption(option, brief) {
  const breakdown = [];
  let total = 0;
  const criteria = brief.scoredCriteria;

  const add = (criterion, weight, earned, reason) => {
    const safeEarned = Math.max(0, Math.min(weight, earned));
    total += safeEarned;
    breakdown.push({ criterion, weight, earned: roundScore(safeEarned), reason });
  };

  if (!option.pack_moc?.length || !criteria.packMoc.length) {
    add("Material", scoreWeights.material, scoreWeights.material / 2, "Missing material on one side; neutral score.");
  } else if (overlap(option.pack_moc, criteria.packMoc)) {
    add("Material", scoreWeights.material, scoreWeights.material, `Matches ${option.pack_moc.join(", ")}.`);
  } else {
    add("Material", scoreWeights.material, 0, `Library material ${option.pack_moc.join(", ")} does not match requested ${criteria.packMoc.join(", ")}.`);
  }

  const size = candidateSize(option);
  if (!size || size.unit !== criteria.fillVolume.unit || !criteria.fillVolume.value) {
    add("Size", scoreWeights.size, scoreWeights.size / 2, "Missing or unit-mismatched size; neutral score.");
  } else {
    const delta = Math.abs(size.value - criteria.fillVolume.value) / criteria.fillVolume.value;
    const earned = delta <= 0.1 ? scoreWeights.size : scoreWeights.size * Math.max(0, 1 - delta);
    add("Size", scoreWeights.size, earned, `${size.label} ${size.value}${size.unit} vs requested ${criteria.fillVolume.value}${criteria.fillVolume.unit}.`);
  }

  if (!option.neck_size_mm || !criteria.neckSizeMm) {
    add("Neck", scoreWeights.neck, scoreWeights.neck / 2, "Missing neck size; neutral score.");
  } else {
    const diff = Math.abs(option.neck_size_mm - criteria.neckSizeMm);
    const earned = diff === 0 ? scoreWeights.neck : diff <= 2 ? scoreWeights.neck * 0.7 : 0;
    add("Neck", scoreWeights.neck, earned, `${option.neck_size_mm} mm vs requested ${criteria.neckSizeMm} mm.`);
  }

  if (!option.moq_min || !criteria.maxMoq) {
    add("MOQ", scoreWeights.moq, scoreWeights.moq / 2, "Missing MOQ; neutral score.");
  } else {
    add("MOQ", scoreWeights.moq, option.moq_min <= criteria.maxMoq ? scoreWeights.moq : 0, `Minimum MOQ ${option.moq_min.toLocaleString()} vs max ${criteria.maxMoq.toLocaleString()}.`);
  }

  if (!option.lead_time_days || !criteria.maxLeadTimeDays) {
    add("Lead time", scoreWeights.leadTime, scoreWeights.leadTime / 2, "Missing lead time; neutral score.");
  } else {
    add("Lead time", scoreWeights.leadTime, option.lead_time_days <= criteria.maxLeadTimeDays ? scoreWeights.leadTime : 0, `${option.lead_time_days} days vs max ${criteria.maxLeadTimeDays} days.`);
  }

  if (!criteria.colours.length || !option.colours?.length) {
    add("Colour", scoreWeights.colour, scoreWeights.colour / 2, "Missing requested or library colour; neutral score.");
  } else if (overlap(option.colours, criteria.colours)) {
    add("Colour", scoreWeights.colour, scoreWeights.colour, `Available colours include ${option.colours.join(", ")}.`);
  } else {
    add("Colour", scoreWeights.colour, 0, `Available colours ${option.colours.join(", ")} do not match requested ${criteria.colours.join(", ")}.`);
  }

  if (!criteria.targetUnitCostInr || option.unit_cost === null || option.unit_cost === undefined) {
    add("Cost", scoreWeights.cost, scoreWeights.cost / 2, "Missing or unset cost target; neutral score.");
  } else {
    add("Cost", scoreWeights.cost, option.unit_cost <= criteria.targetUnitCostInr ? scoreWeights.cost : 0, `INR ${option.unit_cost} vs target INR ${criteria.targetUnitCostInr}.`);
  }

  const baseScore = roundScore(total);
  const origin = option.origin || (option.source === "web" ? "web" : "library");
  const confidence = typeof option.confidence === "number" ? option.confidence : 1;
  const finalScore = option.source === "web"
    ? roundScore(baseScore * (0.75 + confidence * 0.25))
    : baseScore;

  return {
    ...option,
    score: finalScore,
    baseScore,
    breakdown,
    passThrough: brief.passThrough,
    origin
  };
}

function matchOptions(options, brief) {
  const regions = brief.hardFilters.preferredRegions || [];
  let candidates = options.filter((option) => option.category === brief.hardFilters.packType);
  if (regions.length) {
    candidates = candidates.filter((option) => regions.includes(option.region) || option.region === "Global");
  }
  return candidates
    .map((option) => scoreOption(option, brief))
    .sort((a, b) => b.score - a.score || a.supplier_name.localeCompare(b.supplier_name) || a.id.localeCompare(b.id));
}

function matchLibraryOptions(brief) {
  if (!libraryReady) return [];
  return matchOptions(libraryOptions, brief);
}

function mergeDedupeMatches(matches) {
  const byKey = new Map();
  for (const match of matches) {
    const size = candidateSize(match);
    const key = [
      match.supplier_name.toLowerCase().replace(/[^a-z0-9]/g, ""),
      (match.pack_moc || []).join(",").toLowerCase(),
      size?.value ?? "",
      size?.unit ?? "",
      match.neck_size_mm ?? "",
    ].join("|");
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, { ...match });
      continue;
    }
    if (existing.origin === "library" && match.origin === "library") {
      byKey.set(`${key}|${match.id}`, { ...match });
      continue;
    }
    existing.origin = existing.origin === match.origin ? existing.origin : "both";
    existing.sources_seen = [...new Set([...(existing.sources_seen || [existing.source_sheet]), ...(match.sources_seen || [match.source_sheet])])];
    existing.score = Math.max(existing.score, match.score);
    existing.baseScore = Math.max(existing.baseScore || existing.score, match.baseScore || match.score);
    existing.breakdown = existing.score >= match.score ? existing.breakdown : match.breakdown;
    if (!existing.source_url && match.source_url) existing.source_url = match.source_url;
  }
  return [...byKey.values()].sort((a, b) => b.score - a.score || a.supplier_name.localeCompare(b.supplier_name) || a.id.localeCompare(b.id));
}

function formatValue(value, fallback = "Not available") {
  if (value === null || value === undefined || value === "") return fallback;
  if (Array.isArray(value)) return value.length ? value.join(", ") : fallback;
  return String(value);
}

function vendorSizeText(match) {
  const size = candidateSize(match);
  return size ? `${size.value}${size.unit}` : null;
}

function contactText(match) {
  const contacts = match.contacts || [];
  if (!contacts.length) return "Not available";
  return contacts
    .map((contact) => {
      if (typeof contact === "string") return contact;
      return [contact.name, contact.email, contact.phone].filter(Boolean).join(" / ");
    })
    .filter(Boolean)
    .join(", ") || "Not available";
}

function findPlaybookImage(label) {
  const needle = String(label || "").trim().toLowerCase();
  if (!needle || !playbookAssets?.items) return null;
  for (const groups of Object.values(playbookAssets.items)) {
    for (const options of Object.values(groups || {})) {
      for (const [name, meta] of Object.entries(options || {})) {
        if (name.toLowerCase() === needle && meta?.image) return meta.image;
      }
    }
  }
  return null;
}

function packFallbackImage(match) {
  const style = inferMockupStyle(match);
  return (
    findPlaybookImage(match?.category) ||
    findPlaybookImage(style === "pouch" ? "Stand UP Pouch" : style) ||
    findPlaybookImage(match?.pack_moc?.[0]) ||
    findPlaybookImage("Bottle")
  );
}

function imageSrcForMatch(match) {
  const raw = match?.raw || {};
  return (
    match?.image_ref ||
    raw.image ||
    raw.image_ref ||
    raw.imageUrl ||
    raw.image_url ||
    raw.thumbnail ||
    packFallbackImage(match)
  );
}

function modelUrlForMatch(match) {
  const raw = match?.raw || {};
  return [
    match?.model_url,
    match?.modelUrl,
    match?.model_ref,
    raw.model_url,
    raw.modelUrl,
    raw.model_ref,
    raw.glb,
    raw.gltf,
    raw.model,
  ].find((value) => typeof value === "string" && value.trim());
}

function selectedModelUrlForMatch(match) {
  const manualUrl = document.getElementById("mockup-model-url")?.value?.trim();
  return mockupModelObjectUrl || manualUrl || modelUrlForMatch(match) || "";
}

function renderModelViewer(match) {
  const modelUrl = selectedModelUrlForMatch(match);
  const packImage = imageSrcForMatch(match);
  const viewer = document.getElementById("mockup-model-viewer");
  const fallback = document.getElementById("mockup-model-fallback");
  const fallbackImage = document.getElementById("mockup-fallback-image");
  const fallbackTitle = document.getElementById("mockup-fallback-title");
  if (!viewer || !fallback) return;

  if (modelUrl) {
    fallback.hidden = true;
    viewer.hidden = false;
    if (viewer.getAttribute("src") !== modelUrl) viewer.setAttribute("src", modelUrl);
    if (packImage) viewer.setAttribute("poster", packImage);
    else viewer.removeAttribute("poster");
    viewer.setAttribute("alt", `${match?.supplier_name || "Selected pack"} 3D model`);
    return;
  }

  viewer.hidden = true;
  viewer.removeAttribute("src");
  viewer.removeAttribute("poster");
  fallback.hidden = false;
  if (fallbackTitle) fallbackTitle.textContent = match ? "No 3D model attached" : "No pack selected";
  if (packImage && fallbackImage) {
    fallbackImage.src = packImage;
    fallbackImage.alt = `${match?.supplier_name || "Selected pack"} pack image`;
    fallbackImage.hidden = false;
  } else if (fallbackImage) {
    fallbackImage.hidden = true;
    fallbackImage.removeAttribute("src");
  }
}

function packImageMarkup(match, className = "pack-thumb") {
  const src = imageSrcForMatch(match);
  const label = match?.supplier_name || "Pack option";
  if (!src) {
    return `<div class="${className} empty" aria-hidden="true"><span>No image</span></div>`;
  }
  return `<div class="${className}"><img src="${escapeHtml(src)}" alt="${escapeHtml(`${label} pack image`)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('.${className}')?.classList.add('empty'); this.remove();" /></div>`;
}

function confidenceInfo(match) {
  const hasImage = Boolean(imageSrcForMatch(match));
  const fields = [
    match?.supplier_name,
    match?.source_sheet,
    match?.region,
    match?.category,
    match?.pack_moc?.length,
    candidateSize(match),
    match?.neck_size_mm,
    match?.moq_min,
    match?.lead_time_days,
    match?.unit_cost,
    hasImage,
  ];
  const completeness = fields.filter(Boolean).length / fields.length;
  const sourceConfidence = typeof match?.confidence === "number" ? match.confidence : completeness;
  const scoreConfidence = Math.min(1, Math.max(0, (Number(match?.score) || 0) / 100));
  const value = Math.round(((sourceConfidence * 0.45) + (completeness * 0.35) + (scoreConfidence * 0.2)) * 100);
  const label = value >= 78 ? "High" : value >= 55 ? "Medium" : "Low";
  return { value, label, className: label.toLowerCase() };
}

function confidenceBadge(match, compact = false) {
  const info = confidenceInfo(match);
  const label = compact ? `${info.label} ${info.value}%` : `${info.label} confidence ${info.value}%`;
  return `<span class="confidence-badge ${info.className}">${escapeHtml(label)}</span>`;
}

function imageGalleryMarkup(match) {
  const src = imageSrcForMatch(match);
  const label = match?.supplier_name || "Pack option";
  if (!src) {
    return `<section class="review-gallery empty"><div><span>No image linked</span><strong>${escapeHtml(label)}</strong></div></section>`;
  }
  return `<section class="review-gallery">
    <figure>
      <img src="${escapeHtml(src)}" alt="${escapeHtml(`${label} package image preview`)}" referrerpolicy="no-referrer" onerror="this.closest('.review-gallery')?.classList.add('empty'); this.remove();" />
      <figcaption>${escapeHtml(label)} package image</figcaption>
    </figure>
  </section>`;
}

function reviewRow(label, value) {
  return `<div class="review-row"><span>${escapeHtml(label)}</span><strong>${escapeHtml(formatValue(value))}</strong></div>`;
}

function matchesForList(listName) {
  return listName === "web" ? latestWebMatches : latestLibraryMatches;
}

function openVendorReview(listName, index) {
  const match = matchesForList(listName)[index];
  if (!match) return;
  const modal = document.getElementById("vendor-review");
  const content = document.getElementById("vendor-review-content");
  const mockupIndex = latestMockupMatches.findIndex((candidate) => candidate.id === match.id);
  const sourceLabel = match.origin === "both"
    ? `both: ${(match.sources_seen || []).join(", ")}`
    : match.origin;
  const confidence = confidenceInfo(match);
  const raw = match.raw || {};
  const breakdown = (match.breakdown || [])
    .map((row) => `<li><span>${escapeHtml(row.criterion)}</span><p>${escapeHtml(`${row.earned}/${row.weight} - ${row.reason}`)}</p></li>`)
    .join("");
  const sourceButton = match.source_url
    ? `<a class="review-source" href="${escapeHtml(match.source_url)}" target="_blank" rel="noreferrer">Open source page</a>`
    : "";
  const mockupButton = mockupIndex >= 0
    ? `<button type="button" class="review-select" data-review-mockup-index="${mockupIndex}">Use for mockup</button>`
    : "";

  content.innerHTML = `
    <header class="review-head">
      ${packImageMarkup(match, "review-pack-image")}
      <div>
        <span class="review-kicker">Vendor review</span>
        <h2 id="vendor-review-title">${escapeHtml(match.supplier_name)}</h2>
        <p>${escapeHtml([match.source_sheet, match.location_raw, sourceLabel].filter(Boolean).join(" / "))}</p>
        <div class="review-badges">${confidenceBadge(match)}</div>
      </div>
      <span class="score-pill">${match.score}</span>
    </header>
    ${imageGalleryMarkup(match)}
    <div class="review-actions">
      ${sourceButton}
      ${mockupButton}
    </div>
    <div class="review-grid">
      ${reviewRow("Source", match.source_sheet)}
      ${reviewRow("Origin", sourceLabel)}
      ${reviewRow("Region", match.region)}
      ${reviewRow("Location", match.location_raw)}
      ${reviewRow("Category", match.category)}
      ${reviewRow("Material", match.pack_moc)}
      ${reviewRow("Size", vendorSizeText(match))}
      ${reviewRow("Neck", match.neck_size_mm ? `${match.neck_size_mm} mm` : null)}
      ${reviewRow("MOQ", match.moq_min ? match.moq_min.toLocaleString() : null)}
      ${reviewRow("Lead time", match.lead_time_days ? `${match.lead_time_days} days` : null)}
      ${reviewRow("Unit cost", match.unit_cost ? `INR ${match.unit_cost}` : null)}
      ${reviewRow("Confidence", `${confidence.label} (${confidence.value}%)`)}
      ${reviewRow("Contacts", contactText(match))}
    </div>
    <section class="review-section">
      <h3>Match reasons</h3>
      <ul class="review-breakdown">${breakdown}</ul>
    </section>
    <section class="review-section">
      <h3>Source note</h3>
      <p>${escapeHtml(raw.snippet || raw.title || "No source note available for this vendor row.")}</p>
    </section>
  `;
  modal.hidden = false;
  document.body.classList.add("review-open");
  document.getElementById("vendor-review-close").focus();
}

function closeVendorReview() {
  const modal = document.getElementById("vendor-review");
  modal.hidden = true;
  document.body.classList.remove("review-open");
}

function resultCardMarkup(match, listName, index) {
  const size = candidateSize(match);
  const sourceLabel = match.origin === "both"
    ? `both: ${(match.sources_seen || []).join(", ")}`
    : match.origin;
  const meta = [
    match.source_sheet,
    match.location_raw,
    match.pack_moc?.join(", "),
    size ? `${size.value}${size.unit}` : null,
    match.neck_size_mm ? `${match.neck_size_mm} mm neck` : null,
    match.moq_min ? `MOQ ${match.moq_min.toLocaleString()}` : null,
    match.lead_time_days ? `${match.lead_time_days} days` : null,
  ].filter(Boolean).join(" | ");
  const breakdown = match.breakdown
    .slice(0, 4)
    .map((row) => `<div class="breakdown-row"><span>${row.earned}/${row.weight}</span><p>${escapeHtml(`${row.criterion}: ${row.reason}`)}</p></div>`)
    .join("");
  return `<article class="result-card ${escapeHtml(listName)}-result" role="button" tabindex="0" data-match-list="${escapeHtml(listName)}" data-match-index="${index}" aria-label="Review ${escapeHtml(match.supplier_name)}">
    ${packImageMarkup(match)}
    <header>
      <div>
        <strong>${escapeHtml(match.supplier_name)} <span class="origin-pill ${escapeHtml(match.origin)}">${escapeHtml(sourceLabel)}</span></strong>
        <p class="result-meta">${escapeHtml(meta)}</p>
        <div class="result-badges">${confidenceBadge(match, true)}</div>
      </div>
      <span class="score-pill">${match.score}</span>
    </header>
    <div class="breakdown">${breakdown}</div>
    <span class="review-hint">Click to review vendor details</span>
  </article>`;
}

function renderMatches(matches, config = {}) {
  const {
    rootId = "match-results",
    countId = "library-result-count",
    listName = "library",
    emptyMessage = "No rows matched this scan. Try changing Pack Type or preferred region.",
  } = config;
  const root = document.getElementById(rootId);
  document.getElementById(countId).textContent = String(matches.length);
  if (!libraryReady) {
    root.innerHTML = '<p class="notice danger">Internal library data is not loaded yet.</p>';
    return;
  }
  if (!matches.length) {
    root.innerHTML = `<p class="notice warn">${escapeHtml(emptyMessage)}</p>`;
    return;
  }
  root.innerHTML = matches
    .slice(0, 5)
    .map((match, index) => {
      const size = candidateSize(match);
      const sourceLabel = match.origin === "both"
        ? `both: ${(match.sources_seen || []).join(", ")}`
        : match.origin;
      const meta = [
        match.source_sheet,
        match.location_raw,
        match.pack_moc?.join(", "),
        size ? `${size.value}${size.unit}` : null,
        match.neck_size_mm ? `${match.neck_size_mm} mm neck` : null,
        match.moq_min ? `MOQ ${match.moq_min.toLocaleString()}` : null,
        match.lead_time_days ? `${match.lead_time_days} days` : null,
      ].filter(Boolean).join(" | ");
      const breakdown = match.breakdown
        .slice(0, 4)
        .map((row) => `<div class="breakdown-row"><span>${row.earned}/${row.weight}</span><p>${escapeHtml(`${row.criterion}: ${row.reason}`)}</p></div>`)
        .join("");
      return `<article class="result-card ${escapeHtml(listName)}-result" role="button" tabindex="0" data-match-list="${escapeHtml(listName)}" data-match-index="${index}" aria-label="Review ${escapeHtml(match.supplier_name)}">
        ${packImageMarkup(match)}
        <header>
          <div>
            <strong>${escapeHtml(match.supplier_name)} <span class="origin-pill ${escapeHtml(match.origin)}">${escapeHtml(sourceLabel)}</span></strong>
            <p class="result-meta">${escapeHtml(meta)}</p>
            <div class="result-badges">${confidenceBadge(match, true)}</div>
          </div>
          <span class="score-pill">${match.score}</span>
        </header>
        <div class="breakdown">${breakdown}</div>
        <span class="review-hint">Click to review vendor details</span>
      </article>`;
    })
    .join("");
}

function renderSourceMatchCards(matches, maxItems = 8) {
  return matches
    .slice(0, maxItems)
    .map((match, localIndex) => {
      const index = latestWebMatches.findIndex((candidate) => candidate.id === match.id);
      return resultCardMarkup(match, "web", index < 0 ? localIndex : index);
    })
    .join("");
}

function renderWebSourceSections(matches, reports = []) {
  const root = document.getElementById("web-results");
  document.getElementById("web-result-count").textContent = String(matches.length);
  if (!matches.length && !reports.length) {
    root.innerHTML = '<p class="notice warn">No live web rows matched this brief. Library results are still available above.</p>';
    return;
  }

  const sourceNames = [
    ...new Set([
      ...reports.map((report) => report.source).filter(Boolean),
      ...matches.map((match) => match.source_sheet).filter(Boolean),
    ]),
  ];

  root.innerHTML = sourceNames
    .map((sourceName) => {
      const sourceMatches = matches.filter((match) => match.source_sheet === sourceName);
      const report = reports.find((item) => item.source === sourceName) || {};
      const cards = sourceMatches.length
        ? renderSourceMatchCards(sourceMatches, closestPerWebsiteLimit)
        : `<p class="notice warn">No close size matches from ${escapeHtml(sourceName)} for this brief.</p>`;
      const reportText = [
        report.category ? `Category: ${report.category}` : null,
        report.listings === undefined ? null : `${report.listings} scraped rows`,
        report.status ? `Status: ${report.status}` : null,
      ].filter(Boolean).join(" | ");
      return `<section class="source-results">
        <div class="source-results-head">
          <div>
            <h3>${escapeHtml(sourceName)}</h3>
            <p>${escapeHtml(reportText || "Showing closest size matches only")}</p>
          </div>
          <span class="count-pill">${sourceMatches.length}</span>
        </div>
        <div class="match-results">${cards}</div>
      </section>`;
    })
    .join("");
}

function listValue(value, fallback = "Not set") {
  if (Array.isArray(value)) return value.length ? value.join(", ") : fallback;
  if (value === null || value === undefined || value === "") return fallback;
  return String(value);
}

function compactPackSummary(brief) {
  const pack = brief.passThrough?.bottlePack || {};
  const cap = brief.passThrough?.capsAndClosures || {};
  const criteria = brief.scoredCriteria || {};
  return [
    `Pack type: ${listValue(brief.hardFilters?.packType)}`,
    `Format: ${listValue(pack["PACK FORMAT"])}`,
    `Shape: ${listValue(pack["PACK SHAPE"])}`,
    `Material: ${listValue(criteria.packMoc)}`,
    `Fill: ${criteria.fillVolume?.value || "n/a"}${criteria.fillVolume?.unit || ""}`,
    `Neck: ${criteria.neckSizeMm ? `${criteria.neckSizeMm} mm` : "Not set"}`,
    `Cap MOC: ${listValue(criteria.capMoc)}`,
    `Dispensing: ${listValue(cap["DISPENSING SYSTEM"])}`,
  ];
}

function resultLine(match, label) {
  if (!match) return `${label}: No match yet`;
  const size = candidateSize(match);
  const details = [
    match.supplier_name,
    match.source_sheet,
    match.pack_moc?.join(", "),
    size ? `${size.value}${size.unit}` : null,
    `score ${match.score}`,
  ].filter(Boolean).join(" | ");
  return `${label}: ${details}`;
}

function renderBriefResultSummary(brief, libraryMatches = latestLibraryMatches, webMatches = latestWebMatches) {
  const root = document.getElementById("brief-result-summary");
  const total = document.getElementById("brief-result-total");
  if (!root || !brief) return;
  const allMatches = mergeDedupeMatches([...libraryMatches, ...webMatches]);
  total.textContent = String(allMatches.length);
  const commercialRows = [
    ["Target cost", brief.scoredCriteria?.targetUnitCostInr ? `INR ${brief.scoredCriteria.targetUnitCostInr}` : null],
    ["Max MOQ", brief.scoredCriteria?.maxMoq ? brief.scoredCriteria.maxMoq.toLocaleString() : null],
    ["Max lead time", brief.scoredCriteria?.maxLeadTimeDays ? `${brief.scoredCriteria.maxLeadTimeDays} days` : null],
    ["Sustainability", brief.scoredCriteria?.sustainabilityRequired ? "Required" : "Not required"],
  ];
  const resultRows = [
    resultLine(libraryMatches[0], "Top database"),
    resultLine(webMatches[0], "Top web"),
    resultLine(allMatches[0], "Selected first"),
  ];

  root.innerHTML = `
    <div class="brief-result-grid">
      <section>
        <h3>Pack request</h3>
        <ul>${compactPackSummary(brief).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      </section>
      <section>
        <h3>Commercial filters</h3>
        <dl>${commercialRows.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(listValue(value))}</dd></div>`).join("")}</dl>
      </section>
      <section>
        <h3>Returned output</h3>
        <ul>${resultRows.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      </section>
    </div>
  `;
}

function optionSizeLabel(option) {
  const size = candidateSize(option);
  return size ? `${size.value}${size.unit}` : "size n/a";
}

function inferMockupStyle(match) {
  const category = (match?.category || "").toLowerCase();
  const title = (match?.raw?.title || match?.supplier_name || "").toLowerCase();
  if (category.includes("jar")) return "jar";
  if (category.includes("tube")) return "tube";
  if (category.includes("closure") || category.includes("cap")) return "closure";
  if (category.includes("pump") || title.includes("pump")) return "pump";
  if (category.includes("flex") || title.includes("pouch")) return "pouch";
  return "bottle";
}

function emitMockupRender(match, style) {
  const packImage = imageSrcForMatch(match);
  const modelUrl = selectedModelUrlForMatch(match);
  window.dispatchEvent(new CustomEvent("ai-packaging:render-mockup", {
    detail: {
      match,
      style,
      packImage,
      modelUrl,
      modelSource: mockupModelObjectUrl ? "uploaded-file" : modelUrl ? "url" : "procedural",
      brand: state.context.brand || "Brand",
      project: document.getElementById("mockup-label-text")?.value || state.context.projectName || "Project",
    },
  }));
}

function renderMockup(match) {
  const shape = document.getElementById("mockup-shape");
  const brand = document.getElementById("mockup-brand");
  const project = document.getElementById("mockup-project");
  const note = document.getElementById("mockup-pack-note");
  const style = document.getElementById("mockup-style").value || inferMockupStyle(match);

  if (shape) shape.className = `mockup-bottle ${style}`;
  if (brand) brand.textContent = state.context.brand || "Brand";
  if (project) project.textContent = document.getElementById("mockup-label-text").value || state.context.projectName || "Project";

  if (!match) {
    note.textContent = "Top ranked pack will appear here after matching.";
    renderModelViewer(null);
    return;
  }

  const material = match.pack_moc?.join(", ") || "material n/a";
  note.textContent = `${match.supplier_name} | ${material} | ${optionSizeLabel(match)} | score ${match.score}`;
  renderModelViewer(match);
}

function refreshMockupOptions(matches) {
  latestMockupMatches = matches;
  const select = document.getElementById("mockup-pack-select");
  if (!select) return;

  select.innerHTML = matches
    .slice(0, 12)
    .map((match, index) => `<option value="${index}">${escapeHtml(match.supplier_name)} | ${escapeHtml(optionSizeLabel(match))} | ${match.score}</option>`)
    .join("");

  if (matches.length) {
    select.value = "0";
    const style = document.getElementById("mockup-style");
    style.value = inferMockupStyle(matches[0]);
    renderMockup(matches[0]);
  } else {
    renderMockup(null);
  }
}

function selectedMockupMatch() {
  const select = document.getElementById("mockup-pack-select");
  const index = Number(select?.value || 0);
  return latestMockupMatches[index] || latestMockupMatches[0] || null;
}

function wireMockupControls() {
  const upload = document.getElementById("mockup-upload");
  const artwork = document.getElementById("mockup-artwork");
  const modelUpload = document.getElementById("mockup-model-upload");
  const modelUrl = document.getElementById("mockup-model-url");
  upload.addEventListener("change", () => {
    if (!artwork) {
      renderMockup(selectedMockupMatch());
      return;
    }
    const file = upload.files?.[0];
    if (!file) {
      artwork.hidden = true;
      artwork.removeAttribute("src");
      return;
    }
    artwork.src = URL.createObjectURL(file);
    artwork.hidden = false;
    artwork.onload = () => renderMockup(selectedMockupMatch());
  });

  modelUpload.addEventListener("change", () => {
    if (mockupModelObjectUrl) {
      URL.revokeObjectURL(mockupModelObjectUrl);
      mockupModelObjectUrl = null;
    }
    const file = modelUpload.files?.[0];
    if (file) {
      mockupModelObjectUrl = URL.createObjectURL(file);
    }
    renderMockup(selectedMockupMatch());
  });

  modelUrl.addEventListener("input", () => renderMockup(selectedMockupMatch()));
  modelUrl.addEventListener("change", () => renderMockup(selectedMockupMatch()));

  document.getElementById("mockup-pack-select").addEventListener("change", () => {
    const match = selectedMockupMatch();
    document.getElementById("mockup-style").value = inferMockupStyle(match);
    renderMockup(match);
  });

  ["mockup-style", "mockup-label-text"].forEach((id) => {
    document.getElementById(id).addEventListener("input", () => renderMockup(selectedMockupMatch()));
    document.getElementById(id).addEventListener("change", () => renderMockup(selectedMockupMatch()));
  });
}

function renderWebReports(reports) {
  const root = document.getElementById("web-reports");
  root.innerHTML = (reports || [])
    .map((report) => `<div class="web-report ${report.status}">
      <strong>${report.source}: ${report.status}</strong><br>
      ${report.cache_hit === undefined ? "" : `cache ${report.cache_hit ? "hit" : "miss"} | `}
      ${report.listings === undefined ? "" : `${report.listings} listings | `}
      ${report.error ? `${report.error} | ` : ""}
      ${report.compliance_note}
    </div>`)
    .join("");
}

function renderWebReportsDirectOnly(reports) {
  const root = document.getElementById("web-reports");
  root.innerHTML = (reports || [])
    .map((report) => {
      const details = [
        report.query ? `query "${report.query}"` : null,
        report.cache_hit === undefined ? null : `cache ${report.cache_hit ? "hit" : "miss"}`,
        report.listings === undefined ? null : `${report.listings} listings`,
        report.filtered_marketplaces === undefined ? null : `${report.filtered_marketplaces} marketplace/directories filtered`,
        report.error || null,
        report.compliance_note || null,
      ].filter(Boolean).join(" | ");
      return `<div class="web-report ${escapeHtml(report.status)}">
        <strong>${escapeHtml(report.source)}: ${escapeHtml(report.status)}</strong><br>
        ${escapeHtml(details)}
      </div>`;
    })
    .join("");
}

renderWebReports = renderWebReportsDirectOnly;

async function mergeWebResults(brief) {
  const status = document.getElementById("web-status");
  status.textContent = "Live web search queued. Each website will show only its closest size matches.";
  renderMatches([], {
    rootId: "web-results",
    countId: "web-result-count",
    listName: "web",
    emptyMessage: "Live web rows are loading...",
  });
  await new Promise((resolve) => setTimeout(resolve, 700));
  try {
    const response = await fetch("./api/web-search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(brief),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    renderWebReports(payload.source_reports);
    latestWebMatches = closestMatchesBySource(matchOptions(payload.options || [], brief), brief);
    renderWebSourceSections(latestWebMatches, payload.source_reports || []);
    renderBriefResultSummary(brief);
    refreshMockupOptions(mergeDedupeMatches([...latestLibraryMatches, ...latestWebMatches]));
    const blocked = (payload.source_reports || []).filter((report) =>
      ["blocked", "failed", "empty"].includes(report.status),
    ).length;
    status.textContent = `Live web search shortlisted ${latestWebMatches.length} close-size row(s) for "${payload.normalized_query}". ${blocked ? `${blocked} source(s) were blocked, empty, or timed out.` : "All enabled sources responded."}`;
  } catch (error) {
    status.textContent = `Live web search endpoint is unavailable in this local static server. Hosted deployment can run /api/web-search.`;
    renderWebReports([]);
    latestWebMatches = [];
    renderMatches([], {
      rootId: "web-results",
      countId: "web-result-count",
      listName: "web",
      emptyMessage: "Web search endpoint is unavailable in this local static server.",
    });
    refreshMockupOptions(latestLibraryMatches);
  }
}

function renderUsers() {
  const userSelect = document.getElementById("user");
  userSelect.innerHTML = users
    .map((user) => `<option value="${user.id}">${user.name} (${user.role})</option>`)
    .join("");
  userSelect.value = state.userId;
  userSelect.addEventListener("change", () => {
    state.userId = userSelect.value;
    renderStatus();
  });
}

function renderRegions() {
  const regionRoot = document.getElementById("regions");
  regionRoot.innerHTML = regions
    .map((region) => `<button class="chip ${state.numeric.preferredRegions.includes(region) ? "active" : ""}" type="button" data-region="${region}">${region}</button>`)
    .join("");
  regionRoot.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      const region = button.dataset.region;
      state.numeric.preferredRegions = state.numeric.preferredRegions.includes(region)
        ? state.numeric.preferredRegions.filter((item) => item !== region)
        : [...state.numeric.preferredRegions, region];
      if (!state.numeric.preferredRegions.length) state.numeric.preferredRegions = ["India"];
      renderRegions();
      renderStatus();
    });
  });
}

function renderTaxonomy() {
  const root = document.getElementById("taxonomy-sections");
  root.innerHTML = Object.entries(taxonomy)
    .map(([section, groups]) => {
      const optional = section === "SECONDARY PACKAGING" || section === "DECORATION";
      const open = state.openSections[section];
      const body = Object.entries(groups)
        .map(([group, options]) => {
          const isMulti = multiSelectGroups.has(group);
          const chips = options
            .map((option) => {
              const selected = state.selected[section][group].includes(option);
              const meta = playbookMeta(section, group, option);
              const image = meta?.image
                ? `<img class="chip-thumb" src="${escapeHtml(meta.image)}" alt="">`
                : "";
              const title = meta?.description ? ` title="${escapeHtml(meta.description)}"` : "";
              return `<button class="chip ${meta?.image ? "has-media" : ""} ${selected ? "active" : ""}" type="button" data-section="${escapeHtml(section)}" data-group="${escapeHtml(group)}" data-option="${escapeHtml(option)}" data-multi="${isMulti}"${title}>${image}<span>${escapeHtml(option)}</span></button>`;
            })
            .join("");
          return `<div><div class="group-meta"><span class="label">${group}</span><span class="group-mode">${isMulti ? "Multi-select" : "Single-select"}</span></div><div class="chips">${chips}</div></div>`;
        })
        .join("");

      return `<section class="section-panel" data-taxonomy-section="${escapeHtml(section)}">
        <button class="section-head" type="button" data-section-toggle="${section}">
          <span class="section-title"><span>${open ? "v" : ">"}</span>${section}${optional ? '<span class="optional">Optional</span>' : ""}</span>
        </button>
        ${open ? `<div class="section-body">${body}</div>` : ""}
      </section>`;
    })
    .join("");

  root.querySelectorAll("[data-section-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const section = button.dataset.sectionToggle;
      state.openSections[section] = !state.openSections[section];
      renderTaxonomy();
    });
  });

  root.querySelectorAll("[data-option]").forEach((button) => {
    button.addEventListener("click", () => {
      const { section, group, option, multi } = button.dataset;
      const selected = state.selected[section][group];
      state.selected[section][group] =
        multi === "true"
          ? selected.includes(option)
            ? selected.filter((item) => item !== option)
            : [...selected, option]
          : selected.includes(option)
            ? []
            : [option];
      renderTaxonomy();
      renderStatus();
    });
  });
}

function renderStatus() {
  syncContextFromDom();
  syncNumericFromDom();
  document.getElementById("routing-hint").textContent = resolveCategory(
    state.selected["BOTTLE/PACK"]["PACK TYPE"][0] || ""
  );

  const guardrailRoot = document.getElementById("guardrails");
  const hits = evaluateGuardrails();
  guardrailRoot.innerHTML = hits.length
    ? hits
        .map((hit) => `<div class="notice ${hit.severity === "critical" ? "danger" : "warn"}"><strong>${hit.title}</strong><br>${hit.message}</div>`)
        .join("")
    : '<p class="notice">No guardrail warnings for the current brief.</p>';

  const user = getUser();
  const blocked = !can(user, "brief:create");
  const hasCritical = hits.some((hit) => hit.severity === "critical");
  document.getElementById("rbac-panel").hidden = !blocked;
  document.getElementById("submit").disabled = blocked || hasCritical;
  renderAuditLog();
}

function renderAuditLog() {
  const auditRoot = document.getElementById("audit-log");
  const events = getAuditEvents();
  auditRoot.innerHTML = events.length
    ? events
        .map((event) => `<div class="audit-item"><strong>${event.payload.context?.projectName || event.payload.hardFilters.packType || "Unrouted brief"}</strong><span>${event.user.email} - ${new Date(event.timestamp).toLocaleString()}</span></div>`)
        .join("")
    : '<p class="notice">No submitted briefs yet.</p>';
}

function wireNumericInputs() {
  [
    "fillValue",
    "fillUnit",
    "neckSizeMm",
    "targetUnitCostInr",
    "maxMoq",
    "maxLeadTimeDays",
    "requireSustainableMoc"
  ].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderStatus);
    document.getElementById(id).addEventListener("change", renderStatus);
  });
}

function wireContextInputs() {
  ["brand", "projectName", "requester", "neededBy", "productType"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderStatus);
    document.getElementById(id).addEventListener("change", renderStatus);
  });
}

document.getElementById("brief-form").addEventListener("submit", (event) => {
  event.preventDefault();
  syncContextFromDom();
  syncNumericFromDom();
  const hits = evaluateGuardrails();
  if (!can(getUser(), "brief:create") || hits.some((hit) => hit.severity === "critical")) return;

  const brief = buildBrief();
  writeAuditEvent(brief);
  document.getElementById("brief-preview").textContent = JSON.stringify(brief, null, 2);
  document.body.classList.add("results-mode");
  window.scrollTo({ top: 0, behavior: "smooth" });
  latestLibraryMatches = filterReasonableSizeMatches(matchLibraryOptions(brief), brief);
  latestWebMatches = [];
  renderBriefResultSummary(brief);
  renderMatches(latestLibraryMatches, {
    rootId: "match-results",
    countId: "library-result-count",
    listName: "library",
    emptyMessage: "No library rows matched the hard filters. Try changing Pack Type or preferred region.",
  });
  renderBriefResultSummary(brief);
  renderMatches([], {
    rootId: "web-results",
    countId: "web-result-count",
    listName: "web",
    emptyMessage: "Waiting for live web worker rows...",
  });
  refreshMockupOptions(latestLibraryMatches);
  document.getElementById("web-status").textContent = "Library results returned above. Waiting for separate web worker rows...";
  mergeWebResults(brief);
  renderStatus();
});

document.getElementById("back-to-brief").addEventListener("click", () => {
  document.body.classList.remove("results-mode");
  closeVendorReview();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function handleMatchCardClick(event) {
  const card = event.target.closest("[data-match-index]");
  if (!card) return;
  openVendorReview(card.dataset.matchList || "library", Number(card.dataset.matchIndex));
}

function handleMatchCardKeydown(event) {
  if (!["Enter", " "].includes(event.key)) return;
  const card = event.target.closest("[data-match-index]");
  if (!card) return;
  event.preventDefault();
  openVendorReview(card.dataset.matchList || "library", Number(card.dataset.matchIndex));
}

["match-results", "web-results"].forEach((id) => {
  document.getElementById(id).addEventListener("click", handleMatchCardClick);
  document.getElementById(id).addEventListener("keydown", handleMatchCardKeydown);
});

document.getElementById("vendor-review-close").addEventListener("click", closeVendorReview);

document.getElementById("vendor-review").addEventListener("click", (event) => {
  if (event.target.id === "vendor-review") {
    closeVendorReview();
    return;
  }
  const selectButton = event.target.closest("[data-review-mockup-index]");
  if (!selectButton) return;
  const index = Number(selectButton.dataset.reviewMockupIndex);
  const select = document.getElementById("mockup-pack-select");
  if (select) {
    select.value = String(index);
    document.getElementById("mockup-style").value = inferMockupStyle(latestMockupMatches[index]);
    renderMockup(latestMockupMatches[index]);
  }
  closeVendorReview();
  document.querySelector(".mockup-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !document.getElementById("vendor-review").hidden) {
    closeVendorReview();
  }
});

async function boot() {
  renderUsers();
  renderRegions();
  await loadPlaybookAssets();
  renderTaxonomy();
  wireContextInputs();
  wireNumericInputs();
  wireMockupControls();
  await loadLibraryOptions();
  renderStatus();
  renderMockup(null);
}

boot();
