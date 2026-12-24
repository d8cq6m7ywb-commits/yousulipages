// ---------- PHYSICAL CONSTANTS ----------
const PHYS = {
  g:       9.80665,
  P0:      101325,     // standard sea-level pressure (Pa)
  T0:      288.15,     // standard sea-level temperature (K)
  L:       0.0065,     // temperature lapse rate (K/m)
  M:       0.0289652,  // molar mass of dry air (kg/mol)
  R:       8.314462618,// universal gas constant (J/(mol·K))
  Rd:      287.058,    // specific gas constant for dry air (J/(kg·K))
  Rv:      461.495     // specific gas constant for water vapour (J/(kg·K))
};

// ---------- SHARED: AIR DENSITY (single source of truth) ----------
function computeAirDensity(altitude, tempC, rhPct, pressureOverride) {
  const Tkelvin = tempC + 273.15;
  const pressurePa = (pressureOverride > 0)
    ? pressureOverride * 100
    : PHYS.P0 * Math.pow(1 - (PHYS.L * altitude) / PHYS.T0,
                          (PHYS.g * PHYS.M) / (PHYS.R * PHYS.L));

  // Default: dry air via ideal gas
  let rho = (PHYS.M * pressurePa) / (PHYS.R * Tkelvin);

  // If humidity is provided, use moist-air equation
  if (rhPct !== null) {
    const es_hPa = 6.1094 * Math.exp(17.625 * tempC / (tempC + 243.04)); // Magnus-Tetens
    const es = es_hPa * 100;                                // saturation vapour pressure (Pa)
    const e  = Math.min(es, Math.max(0, (rhPct / 100) * es)); // actual vapour pressure
    const pd = Math.max(0, pressurePa - e);                   // partial pressure dry air
    rho = (pd / (PHYS.Rd * Tkelvin)) + (e / (PHYS.Rv * Tkelvin));
  }

  return { rho, pressurePa };
}

// ---------- SHARED: READ COMMON UI INPUTS ----------
function readCommonInputs() {
  const unit = document.getElementById("unit").value;
  const pmLocation = document.getElementById("pmLocation").value;

  let altitude        = +document.getElementById("altitude").value || 0;
  let tempC           = +document.getElementById("tempC").value || 0;
  let rhField         = document.getElementById("rhPct").value;
  let rhPct           = rhField === "" ? null : Math.min(Math.max(+rhField, 0), 100);
  let pressureOverride = +document.getElementById("pOverride").value;

  let riderWeight = +document.getElementById("rider-weight-kg").value || 0;
  let clothesGear = +document.getElementById("clothes-gear-kg").value || 0;
  let bikeWeight  = +document.getElementById("bike-weight-kg").value || 0;

  let wind = +document.getElementById("wind-kmh").value || 0;
  let crr  = +document.getElementById("crr_rolling").value || 0.0036;
  let drivetrainEff = (+document.getElementById("driveTrainEfficiency").value || 98) / 100;

  if (unit === "imperial") {
    riderWeight /= 2.20462;
    clothesGear /= 2.20462;
    bikeWeight  /= 2.20462;
    wind *= 1.60934;
  }

  const totalMass = riderWeight + clothesGear + bikeWeight;
  const { rho, pressurePa } = computeAirDensity(altitude, tempC, rhPct, pressureOverride);
  const windMs = wind / 3.6;

  return {
    unit, pmLocation,
    altitude, tempC, rhPct, pressureOverride,
    riderWeight, clothesGear, bikeWeight, totalMass,
    wind, windMs,
    crr, drivetrainEff,
    rho, pressurePa
  };
}

// ---------- SINGLE-POINT CDA CALCULATOR ----------
// The boxes are read in the unit chosen, so their labels say it.
function labelUnits() {
  const imperial = document.getElementById("unit").value === "imperial";
  document.querySelectorAll("[data-unit]").forEach((el) => {
    el.textContent = el.dataset.unit.split("|")[imperial ? 1 : 0];
  });
}
function switchUnit() { convertBoxes(); labelUnits(); noResult(); }

/** The numbers go along with the unit. Only the words did: 70 kg, 9 kg and
 *  30 km were read as pounds and miles, a CdA of 0.111 (audit CT-17). */
const UNIT_BOXES = {
  // factor, digits in metric, digits in imperial: enough to come back the same
  "rider-weight-kg": [2.20462, 1, 1], "clothes-gear-kg": [2.20462, 1, 1], "bike-weight-kg": [2.20462, 1, 1],
  "distance-km": [1 / 1.60934, 2, 3], "total-climb-m": [3.28084, 0, 0], "wind-kmh": [1 / 1.60934, 1, 2],
};
let unitNow = "metric";
function convertBoxes() {
  const to = document.getElementById("unit").value;
  if (to === unitNow) return;
  unitNow = to;
  Object.keys(UNIT_BOXES).forEach((id) => {
    const [factor, metric, imperial] = UNIT_BOXES[id];
    const box = document.getElementById(id), typed = parseFloat(box.value);
    if (!isNaN(typed)) box.value = +(to === "imperial" ? typed * factor : typed / factor)
      .toFixed(to === "imperial" ? imperial : metric);
  });
}

/** No number on the page: it opened with the CdA of its example boxes, and a
 *  ride without a usable second left that number standing as its result. */
function noResult() {
  const blank = { cda: "\u2014", speed: "\u2014", slopeGrade: "\u2014", rhoUsed: "-", pressureUsed: "-" };
  Object.keys(blank).forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = blank[id];
  });
}

function showWarning(msg) {
  const w = document.getElementById("warn");
  w.textContent = msg;
  w.style.display = "block";
}

function clearWarning() {
  const w = document.getElementById("warn");
  w.style.display = "none";
  w.textContent = "";
}

function calculateResult() {
  clearWarning();
  const inp = readCommonInputs();

  let distance = +document.getElementById("distance-km").value || 1;
  let climb    = +document.getElementById("total-climb-m").value || 0;

  if (inp.unit === "imperial") {
    distance *= 1.60934;
    climb    /= 3.28084;
  }

  let timeH = (+document.getElementById("hh").value || 0)
            + (+document.getElementById("mm").value || 0) / 60
            + (+document.getElementById("ss").value || 0) / 3600;
  timeH = Math.max(timeH, 0.0001);

  let power = +document.getElementById("power").value || 0;

  // Speeds
  const speedKmH = distance / timeH;
  const v_g   = speedKmH * (1000 / 3600);     // ground speed (m/s)
  const v_as  = Math.max(0, v_g + inp.windMs); // airspeed (m/s)

  // Grade: slopeFraction = rise / road_distance ≈ sin(theta) for GPS distance
  // For safety use proper trig regardless
  const slopeFraction = climb / (distance * 1000);
  const cosTheta = 1 / Math.sqrt(1 + slopeFraction * slopeFraction);
  const sinTheta = slopeFraction * cosTheta;   // FIX #4: use sin(theta) for climb power

  // Resistive powers
  const powerRolling = PHYS.g * inp.totalMass * inp.crr * cosTheta * v_g;
  const powerClimb   = PHYS.g * inp.totalMass * sinTheta * v_g;  // FIX #4

  // Power at wheel (depends on PM location)
  const powerAtWheel = (inp.pmLocation === "crank")
    ? power * inp.drivetrainEff
    : power;

  const powerAero = powerAtWheel - powerRolling - powerClimb;
  const denom     = 0.5 * inp.rho * v_as * v_as * v_g;

  if (denom <= 0 || powerAero <= 0) {
    document.getElementById("cda").textContent = "—";
    showWarning("Infeasible inputs: aero power \u2264 0 (or zero airspeed). Check wind sign, climb, Crr, power, and time/distance.");
  } else {
    const cda = powerAero / denom;
    document.getElementById("cda").textContent = cda.toFixed(3);
  }

  // Outputs
  const speedDisplay = inp.unit === 'imperial' ? (speedKmH / 1.60934).toFixed(2) : speedKmH.toFixed(2);
  document.getElementById("speed").textContent =
    `${speedDisplay} ${inp.unit === 'imperial' ? 'mph' : 'km/h'}`;
  document.getElementById("slopeGrade").textContent =
    (slopeFraction * 100).toFixed(4) + " %";
  document.getElementById("rhoUsed").textContent =
    `${inp.rho.toFixed(4)} kg/m\u00b3`;
  document.getElementById("pressureUsed").textContent =
    `${(inp.pressurePa / 100).toFixed(1)} hPa`;
}

function _cdaInit() {
  // Wire each page's inputs once. new.yousuli.co calls this again when the
  // page is shown again after an in-site link (Next keeps the script loaded
  // and does not rerun it, but the page's inputs are new).
  const fitInput = document.getElementById("fitFileInput");
  if (!fitInput || fitInput._cdaWired) return;
  fitInput._cdaWired = true;
  // A page shown again starts empty: forget the last file.
  currentFitData = null;
  lastAnalysis = null;
  resetValues();
  fitInput.addEventListener("change", handleFitFileSelect);

  const modeSel = document.getElementById("analysisMode");
  if (modeSel) {
    modeSel.addEventListener("change", () => syncLapCheckboxMode(true));
  }
}

function resetValues() {
  document.getElementById("unit").value = unitNow = "metric";
  labelUnits();
  document.getElementById("pmLocation").value = "crank";
  document.getElementById("altitude").value = 100;
  document.getElementById("tempC").value = 20;
  document.getElementById("rhPct").value = "";
  document.getElementById("pOverride").value = "";

  document.getElementById("rider-weight-kg").value = 70;
  document.getElementById("clothes-gear-kg").value = 1;
  document.getElementById("bike-weight-kg").value = 9;

  document.getElementById("distance-km").value = 30;
  document.getElementById("total-climb-m").value = 0;
  document.getElementById("wind-kmh").value = 0;

  document.getElementById("power").value = 180;
  document.getElementById("crr_rolling").value = 0.0036;
  document.getElementById("driveTrainEfficiency").value = 98;

  document.getElementById("hh").value = 1;
  document.getElementById("mm").value = 0;
  document.getElementById("ss").value = 0;

  clearWarning();
  noResult();
}

// ---------- SHARED ENVIRONMENT FOR FIT ANALYZER ----------
function getEnvParamsForSamples() {
  const inp = readCommonInputs();   // FIX #1: uses shared air density + input reading

  return {
    rho:        inp.rho,           // fallback rho (used when record has no altitude)
    totalMass:  inp.totalMass,
    crr:        inp.crr,
    g:          PHYS.g,
    windMs:     inp.windMs,
    powerAtWheelFactor: (inp.pmLocation === "crank") ? inp.drivetrainEff : 1,
    // FIX #8: carry temp/humidity so we can recompute rho per-sample from FIT altitude
    tempC:           inp.tempC,
    rhPct:           inp.rhPct,
    pressureOverride: inp.pressureOverride,
    // FIX #9: effective mass multiplier for kinetic term (wheel rotational inertia)
    // Typical road bike: ~4% added effective mass for acceleration
    kineticMassFactor: 1.04
  };
}

// ---------- FIT FILE CDA ANALYZER ----------
let currentFitData = null;
let fitScatterChart = null;
let fitTimeChart = null;
let fitHistogramChart = null;
let fitLapBarChart = null;
let lastAnalysis = null;   // store for CSV export

function resolveFitParserCtor() {
  const w = window;
  const fromDirect = w.FitParser;
  const fromFitObj = w.FIT && w.FIT.FitParser;

  const ctor = (typeof fromDirect === "function") ? fromDirect :
               (typeof fromFitObj === "function") ? fromFitObj :
               null;

  if (!ctor) {
    console.error("FitParser global not found on window:", {
      FitParser: w.FitParser,
      FIT: w.FIT
    });
  }
  return ctor;
}

function handleFitFileSelect(evt) {
  const file     = evt.target.files && evt.target.files[0];
  const statusEl = document.getElementById("fitStatus");
  const lapBody  = document.getElementById("lapTableBody");
  const summaryEl = document.getElementById("fitSummary");
  const statsTable = document.getElementById("fitStatsTable");
  const statsBody  = document.getElementById("fitStatsBody");

  if (lapBody)   lapBody.innerHTML = "";
  if (summaryEl) summaryEl.textContent = "";
  if (statsBody) statsBody.innerHTML = "";
  if (statsTable) statsTable.style.display = "none";
  noResult();

  if (!file) {
    statusEl.textContent = "";
    currentFitData = null;
    return;
  }

  const FitParserCtor = resolveFitParserCtor();
  if (!FitParserCtor) {
    statusEl.textContent = "FIT parser not found (bundle.js).";
    currentFitData = null;
    return;
  }

  statusEl.textContent = `Reading ${file.name}\u2026`;

  const reader = new FileReader();
  reader.onload = function(e) {
    const buffer = e.target.result;
    try {
      const fitParser = new FitParserCtor({
        force: true,
        speedUnit: "m/s",
        lengthUnit: "m",
        temperatureUnit: "celsius",
        mode: "cascade",
        elapsedRecordField: true
      });

      fitParser.parse(buffer, function(error, data) {
        if (error) {
          console.error(error);
          statusEl.textContent = "Error parsing FIT file.";
          currentFitData = null;
          return;
        }
        currentFitData = normaliseFitDataFromFitParser(data);
        statusEl.textContent =
          `Parsed ${currentFitData.records.length} records, ${currentFitData.laps.length} laps.`;
        renderLapTable(currentFitData.laps, getEnvParamsForSamples(), readFilterConfig());
        syncLapCheckboxMode();
      });
    } catch(err) {
      console.error(err);
      statusEl.textContent = "Exception while parsing FIT file.";
      currentFitData = null;
    }
  };
  reader.onerror = function() {
    statusEl.textContent = "Error reading file.";
    currentFitData = null;
  };
  reader.readAsArrayBuffer(file);
}

function toNumber(x) {
  const v = (typeof x === "object" && x !== null && "value" in x) ? x.value : x;
  const n = Number(v);
  return isFinite(n) ? n : null;
}

function normaliseRecord(r) {
  const speed   = toNumber(r.speed)    ?? toNumber(r.enhanced_speed) ?? null;
  const dist    = toNumber(r.distance) ?? toNumber(r.total_distance) ?? null;
  const alt     = toNumber(r.altitude) ?? toNumber(r.enhanced_altitude) ?? null;
  const power   = toNumber(r.power) ?? 0;
  const cadence = toNumber(r.cadence);
  const ts      = r.timestamp ? new Date(r.timestamp) : null;

  // Ghibli aero sensor fields
  const gibliCdA  = toNumber(r.gibli_cda_value_m2) ?? null;
  const gibliCode = toNumber(r.gibli_cda_code) ?? null;
  const gibliWind = toNumber(r.gibli_cda_relative_windspeed_mps) ?? null;
  const gibliYaw  = toNumber(r.gibli_cda_yaw_degs) ?? null;

  // Position, for the out-and-back wind solve. fit-file-parser gives
  // degrees; a raw FIT value in semicircles is converted.
  let lat = toNumber(r.position_lat), lng = toNumber(r.position_long);
  if (lat != null && Math.abs(lat) > 180) lat *= 180 / 2147483648;
  if (lng != null && Math.abs(lng) > 180) lng *= 180 / 2147483648;

  return {
    lat: lat,
    lng: lng,
    t: ts,
    distance: dist,
    speed: speed,
    altitude: alt,
    power: power,
    cadence: cadence,
    grade: 0,
    gibliCdA: gibliCdA,
    gibliCode: gibliCode,
    gibliWind: gibliWind,
    gibliYaw: gibliYaw
  };
}

// FIX #2: smooth altitude before computing grade to reduce GPS noise
function addGradeFromAlt(records, windowSize) {
  if (!records || records.length < 2) return;
  if (windowSize == null) windowSize = 7;

  // Step 1: smooth altitude with centred moving average
  const rawAlt = records.map(r => r.altitude);
  const smoothed = rawAlt.map((_, i) => {
    const half = Math.floor(windowSize / 2);
    const lo   = Math.max(0, i - half);
    const hi   = Math.min(rawAlt.length - 1, i + half);
    let sum = 0, count = 0;
    for (let j = lo; j <= hi; j++) {
      if (rawAlt[j] != null) { sum += rawAlt[j]; count++; }
    }
    return count ? sum / count : null;
  });

  // Step 2: compute grade from smoothed altitude and distance deltas
  for (let i = 1; i < records.length; i++) {
    const r0 = records[i - 1], r1 = records[i];
    const d_m  = (r1.distance != null && r0.distance != null)
      ? (r1.distance - r0.distance) : 0;
    const dz_m = (smoothed[i] != null && smoothed[i - 1] != null)
      ? (smoothed[i] - smoothed[i - 1]) : 0;
    r1.grade = (d_m > 1) ? (dz_m / d_m) : 0;
  }
  records[0].grade = records[1].grade;
}

/**
 * Normaliser:
 * 1) Collect all records into a flat array.
 * 2) Reconstruct laps from lap objects (Garmin etc.).
 * 3) Fall back to a single synthetic lap if needed.
 */
function normaliseFitDataFromFitParser(data) {
  // collect all records (deep traversal)
  function collectAllRecords(node, out) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) collectAllRecords(item, out);
      return;
    }
    for (const key in node) {
      if (!Object.prototype.hasOwnProperty.call(node, key)) continue;
      const val = node[key];
      if ((key === "records" || key === "record") && Array.isArray(val)) {
        out.push(...val);
      } else {
        collectAllRecords(val, out);
      }
    }
  }

  const rawRecords = [];
  collectAllRecords(data, rawRecords);

  const records = rawRecords.map(normaliseRecord);
  if (records.length) {
    addGradeFromAlt(records);  // uses smoothed altitude now
  }

  // collect lap-like objects
  function looksLikeLap(obj) {
    if (!obj || typeof obj !== "object") return false;
    const hasDist = ("total_distance" in obj) || ("total_timer_distance" in obj);
    const hasTime = ("total_timer_time" in obj) || ("start_time" in obj) || ("timestamp" in obj);
    return hasDist && hasTime;
  }

  function collectLapCandidates(node, out) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) collectLapCandidates(item, out);
      return;
    }
    for (const key in node) {
      if (!Object.prototype.hasOwnProperty.call(node, key)) continue;
      const val = node[key];
      if (Array.isArray(val) && (key === "laps" || key === "lap")) {
        val.forEach(v => { if (looksLikeLap(v)) out.push(v); });
      } else if (typeof val === "object" && val) {
        collectLapCandidates(val, out);
      }
    }
  }

  const lapCandidates = [];
  collectLapCandidates(data, lapCandidates);

  let laps = [];

  if (records.length) {
    if (lapCandidates.length >= 1) {
      const normLaps = lapCandidates.map((lap) => {
        const startRaw = lap.start_time || lap.timestamp || null;
        const start = startRaw ? new Date(startRaw) : null;
        const tt = toNumber(lap.total_timer_time);
        let end = null;
        if (start && tt != null) {
          end = new Date(start.getTime() + tt * 1000);
        }

        const totalDistance =
          toNumber(lap.total_distance) ??
          toNumber(lap.total_timer_distance) ??
          null;

        const avgSpeed = toNumber(lap.avg_speed) ?? null;
        const avgPower = toNumber(lap.avg_power) ?? null;

        return { start, end, totalDistance, totalTimerTime: tt, avgSpeed, avgPower };
      }).filter(l => l.start);

      normLaps.sort((a, b) => a.start - b.start);

      // fill missing ends
      for (let i = 0; i < normLaps.length; i++) {
        if (!normLaps[i].end) {
          const next = normLaps[i + 1];
          if (next && next.start) {
            normLaps[i].end = new Date(next.start.getTime() - 1000);
          }
        }
      }
      const lastRecTime = records.length ? records[records.length - 1].t : null;
      const lastLap = normLaps[normLaps.length - 1];
      if (lastLap && !lastLap.end && lastRecTime) {
        lastLap.end = lastRecTime;
      }

      laps = normLaps.map((lap, idx) => {
        const lapRecs = records.filter(r =>
          r.t && lap.start && lap.end && r.t >= lap.start && r.t <= lap.end
        );

        let totalDistance = lap.totalDistance;
        if (lapRecs.length && totalDistance == null) {
          const firstD = lapRecs[0].distance;
          const lastD  = lapRecs[lapRecs.length - 1].distance;
          if (lastD != null) {
            totalDistance =
              (firstD != null && lastD >= firstD) ? (lastD - firstD) : lastD;
          }
        }

        let totalTimerTime = lap.totalTimerTime;
        if (lapRecs.length && (!isFinite(totalTimerTime) || totalTimerTime == null)) {
          const firstT = lapRecs[0].t;
          const lastT  = lapRecs[lapRecs.length - 1].t;
          if (firstT && lastT) {
            totalTimerTime = (lastT - firstT) / 1000;
          }
        }

        let avgPower = lap.avgPower;
        if (lapRecs.length && (!isFinite(avgPower) || avgPower == null)) {
          let sumP = 0, nP = 0;
          for (const r of lapRecs) {
            if (r.power != null && isFinite(r.power)) { sumP += r.power; nP++; }
          }
          avgPower = nP ? sumP / nP : null;
        }

        let avgSpeed = lap.avgSpeed;
        if ((avgSpeed == null || !isFinite(avgSpeed)) &&
            totalTimerTime && totalDistance) {
          avgSpeed = totalDistance / totalTimerTime;
        }

        return {
          index: idx,
          displayIndex: idx + 1,
          use: true,
          // Laps whose time window matched no records used to be DROPPED
          // here, so the table showed fewer laps than the head unit and
          // the numbering drifted from what the athlete saw. Keep them as
          // display-only rows instead (no checkbox → the compute and
          // export paths, which select via checkboxes, ignore them).
          usable: lapRecs.length > 0,
          totalDistance,
          totalTimerTime,
          avgSpeed,
          avgPower,
          records: lapRecs
        };
      });
      // If NO lap matched any records, fall through to the synthetic
      // whole-file lap exactly as before.
      if (!laps.some(l => l.usable)) laps = [];
    }

    // Fallback: single synthetic lap
    if (!laps.length) {
      const first = records[0];
      const last  = records[records.length - 1];

      let totalDistance = null;
      if (last.distance != null) {
        if (first.distance != null && last.distance >= first.distance) {
          totalDistance = last.distance - first.distance;
        } else {
          totalDistance = last.distance;
        }
      }

      let totalTimerTime = null;
      if (first.t && last.t) {
        totalTimerTime = (last.t - first.t) / 1000;
      }

      let sumP = 0, nP = 0;
      for (const r of records) {
        if (r.power != null && isFinite(r.power)) { sumP += r.power; nP++; }
      }
      const avgPower = nP ? sumP / nP : null;

      laps.push({
        index: 0,
        displayIndex: 1,
        use: true,
        totalDistance: totalDistance,
        totalTimerTime: totalTimerTime,
        avgSpeed: null,
        avgPower: avgPower,
        records: records
      });
    }
  }

  return { laps, records };
}

// Per-lap CdA, two methods kept apart (Fable, 26 Nov 2026: one column
// mixing them showed 0.221 on one lap and 0.271 on the next, same suit):
//   median  the median of the lap's seconds, on every lap;
//   solved  the wind-solved value, only when the lap itself rides both
//           ways of an out-and-back (else null).
function computeLapCdAInfo(lapRecords, env, cfg) {
  const median = computeLapMedianOnly(lapRecords, env, cfg);
  const solved = solvedCdA(solveOutAndBackWind(collectWindSamples(lapRecords, env, cfg)));
  return (median == null && solved == null) ? null : { median, solved };
}

function computeLapMedianCdA(lapRecords, env, cfg) {
  return computeLapMedianOnly(lapRecords, env, cfg);
}

function computeLapMedianOnly(lapRecords, env, cfg) {
  const cdas = [];
  for (let i = 0; i < lapRecords.length; i++) {
    const rec = lapRecords[i];
    if (!isUsableRecord(rec, cfg)) continue;
    const prevRec = (i > 0) ? lapRecords[i - 1] : null;
    const cda = computeCdAForRecord(rec, prevRec, env);
    if (isFinite(cda) && cda >= cfg.minCdA && cda <= cfg.maxCdA) cdas.push(cda);
  }
  if (!cdas.length) return null;
  cdas.sort((a, b) => a - b);
  return cdas[Math.floor(cdas.length * 0.5)];
}

function computeLapGhibliMedianCdA(lapRecords, cfg) {
  const cdas = [];
  for (let i = 0; i < lapRecords.length; i++) {
    const rec = lapRecords[i];
    if (!isUsableRecord(rec, cfg)) continue;
    if (rec.gibliCdA == null || rec.gibliCode !== 1) continue;
    const gCdA = rec.gibliCdA;
    if (isFinite(gCdA) && gCdA >= cfg.minCdA && gCdA <= cfg.maxCdA) cdas.push(gCdA);
  }
  if (!cdas.length) return null;
  cdas.sort((a, b) => a - b);
  return cdas[Math.floor(cdas.length * 0.5)];
}

function renderLapTable(laps, env, cfg, preserveChecks) {
  const body = document.getElementById("lapTableBody");
  if (!body) return;

  // Save current checkbox state before re-rendering
  const savedChecks = {};
  if (preserveChecks) {
    document.querySelectorAll(".lap-use").forEach(cb => {
      const idx = cb.getAttribute("data-lap-index");
      savedChecks[idx] = cb.checked;
    });
  }

  body.innerHTML = "";
  if (!laps || !laps.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 8;
    td.textContent = "No laps found in file.";
    td.style.textAlign = "center";
    tr.appendChild(td);
    body.appendChild(tr);
    return;
  }

  const maxDist = Math.max(...laps.map(l => l.totalDistance || 0));

  laps.forEach(lap => {
    const tr = document.createElement("tr");
    const distKm = lap.totalDistance != null ? (lap.totalDistance / 1000) : null;
    const timeMin = lap.totalTimerTime != null ? (lap.totalTimerTime / 60) : null;

    // Use saved state if available, otherwise fall back to a default that
    // depends on the analysis mode: in race mode the checkboxes are forced
    // on anyway, but in lap-select mode NOTHING is pre-ticked — the coach
    // opts laps in, instead of hunting for pre-guessed ticks to remove.
    const modeEl = document.getElementById("analysisMode");
    const lapSelectMode = modeEl && modeEl.value === "laps";
    let isChecked;
    if (preserveChecks && (String(lap.index) in savedChecks)) {
      isChecked = savedChecks[String(lap.index)];
    } else if (lapSelectMode) {
      isChecked = false;
    } else {
      isChecked = !maxDist || (lap.totalDistance && lap.totalDistance > 0.3 * maxDist);
    }

    let lapSpeedKmh = null;
    if (distKm != null && timeMin != null && timeMin > 0.01) {
      lapSpeedKmh = distKm / (timeMin / 60);
    } else if (lap.avgSpeed != null) {
      lapSpeedKmh = lap.avgSpeed * 3.6;
    }

    // Per-lap median CdA (calculated + Ghibli)
    let lapCdaStr = "\u2013";
    let lapGhibliStr = "\u2013";
    if (env && cfg && lap.records && lap.records.length) {
      // The median always comes first: the Yousuli save reads this cell
      // with parseFloat, so it stores one method for every lap.
      const info = computeLapCdAInfo(lap.records, env, cfg);
      if (info != null) {
        lapCdaStr = (info.median != null ? info.median.toFixed(3) : "\u2013") +
          (info.solved != null
            ? `<br><span style="font-size:0.85em;color:#1d4ed8;font-weight:600;" ` +
              `title="This lap rides both ways of an out-and-back, so its wind is solved. The number above is the median of its seconds, as on every lap.">` +
              `wind-solved ${info.solved.toFixed(3)}</span>`
            : "");
      }
      const gMed = computeLapGhibliMedianCdA(lap.records, cfg);
      if (gMed != null) lapGhibliStr = `<span style="color:#16a34a;font-weight:600;">${gMed.toFixed(3)}</span>`;
    }

    const unusable = lap.usable === false;
    if (unusable) tr.style.opacity = "0.55";
    tr.innerHTML = `
      <td>${lap.displayIndex}</td>
      <td>${unusable
            ? '<span title="No usable samples in this lap\u2019s time window \u2014 shown for completeness, cannot be selected.">\u2013</span>'
            : `<input type="checkbox" class="lap-use" data-lap-index="${lap.index}" ${isChecked ? "checked" : ""}>`}</td>
      <td>${distKm != null ? distKm.toFixed(2) : "\u2013"}</td>
      <td>${timeMin != null ? timeMin.toFixed(1) : "\u2013"}</td>
      <td>${lapSpeedKmh != null && isFinite(lapSpeedKmh) ? lapSpeedKmh.toFixed(1) + " km/h" : "\u2013"}</td>
      <td>${lap.avgPower != null ? lap.avgPower.toFixed(0) + " W" : "\u2013"}</td>
      <td>${lapCdaStr}</td>
      <td>${lapGhibliStr}</td>
    `;
    body.appendChild(tr);
  });
}

/** Force all laps checked + disabled in race mode; re-enable in lap mode.
 *  fromModeChange is true only for a user-initiated mode switch: switching
 *  INTO lap-select clears every tick so the coach opts laps in from a clean
 *  slate. Render-time re-syncs pass nothing, so recalculations never wipe a
 *  manual selection. */
function syncLapCheckboxMode(fromModeChange) {
  const modeSel = document.getElementById("analysisMode");
  if (!modeSel) return;
  const mode = modeSel.value;
  const checkboxes = document.querySelectorAll(".lap-use");
  checkboxes.forEach(cb => {
    if (mode === "race") {
      cb.checked = true;
      cb.disabled = true;
    } else {
      cb.disabled = false;
      if (fromModeChange === true) cb.checked = false;
    }
  });
}

// FIX #3: rolling-window smoothing on speed and power before CdA computation
function smoothRecords(records, windowSec) {
  if (!windowSec || windowSec <= 1) return records;
  const halfMs = (windowSec / 2) * 1000;

  return records.map((rec, i) => {
    if (rec.t == null) return rec;
    const tMs = rec.t.getTime();
    let sumS = 0, sumP = 0, n = 0;

    // Look backward
    for (let j = i; j >= 0; j--) {
      if (!records[j].t) break;
      if (tMs - records[j].t.getTime() > halfMs) break;
      if (records[j].speed != null) sumS += records[j].speed;
      if (records[j].power != null) sumP += records[j].power;
      n++;
    }
    // Look forward (skip index i to avoid double-count)
    for (let j = i + 1; j < records.length; j++) {
      if (!records[j].t) break;
      if (records[j].t.getTime() - tMs > halfMs) break;
      if (records[j].speed != null) sumS += records[j].speed;
      if (records[j].power != null) sumP += records[j].power;
      n++;
    }

    if (!n) return rec;
    return Object.assign({}, rec, {
      speed: sumS / n,
      power: sumP / n
    });
  });
}

// FIX #6: read configurable filter values from UI (with fallback defaults)
function readFilterConfig() {
  const el = id => document.getElementById(id);
  return {
    minSpeedKmh: +(el("cfgMinSpeed")  ? el("cfgMinSpeed").value  : 10),
    maxSpeedKmh: +(el("cfgMaxSpeed")  ? el("cfgMaxSpeed").value  : 65),
    minPowerW:   +(el("cfgMinPower")  ? el("cfgMinPower").value  : 80),
    maxPowerW:   +(el("cfgMaxPower")  ? el("cfgMaxPower").value  : 900),
    maxAbsGrade: +(el("cfgMaxGrade")  ? el("cfgMaxGrade").value  : 6) / 100,
    minCdA:      +(el("cfgMinCdA")    ? el("cfgMinCdA").value    : 0.10),
    maxCdA:      +(el("cfgMaxCdA")    ? el("cfgMaxCdA").value    : 0.50)
  };
}

function runFitAnalysis() {
  const statusEl   = document.getElementById("fitStatus");
  const summaryEl  = document.getElementById("fitSummary");
  const statsTable = document.getElementById("fitStatsTable");
  const statsBody  = document.getElementById("fitStatsBody");

  if (!currentFitData) {
    statusEl.textContent = "No FIT file parsed yet.";
    return;
  }
  noResult();

  const mode   = document.getElementById("analysisMode").value;
  const env    = getEnvParamsForSamples();
  const config = readFilterConfig();   // FIX #6: configurable filters

  // Read smoothing window from UI
  const smoothEl  = document.getElementById("smoothWindow");
  const smoothSec = smoothEl ? +smoothEl.value : 0;

  let records = [];

  if (mode === "laps") {
    const checkboxes = document.querySelectorAll(".lap-use");
    const idxSet = new Set();
    checkboxes.forEach(cb => {
      if (cb.checked) {
        const idx = Number(cb.getAttribute("data-lap-index"));
        idxSet.add(idx);
      }
    });
    currentFitData.laps.forEach(lap => {
      if (idxSet.has(lap.index)) {
        records.push(...lap.records);
      }
    });
  } else {
    records = currentFitData.records.slice();
  }

  if (!records.length) {
    statusEl.textContent = "No records in selected laps.";
    return;
  }

  // FIX #3: apply rolling smoothing
  const smoothed = smoothRecords(records, smoothSec);

  // The wind solve runs on the raw records, like the lap table: smoothing
  // pulls the braking seconds before a U-turn over the speed and power
  // filters, and the energy sum then books the brakes as drag (Fable,
  // 26 Nov 2026: 5-min legs read 0.252 for a true 0.230 at 30 s smoothing).
  const analysis = analyseCdAFromRecords(smoothed, env, config, records);
  analysis.wholeFile = mode !== "laps";
  analysis.lapCount = currentFitData.laps.length;
  lastAnalysis = analysis;   // store for CSV export
  renderFitAnalysis(analysis, summaryEl, statsTable, statsBody);
  statusEl.textContent =
    `Used ${analysis.countAll} samples after filtering` +
    (smoothSec > 1 ? ` (${smoothSec}s smoothing).` : `.`);

  // Re-render lap table with per-lap CdA now that env/config are known
  // preserveChecks=true so user's tick selections are not overwritten
  renderLapTable(currentFitData.laps, env, config, true);
  syncLapCheckboxMode();

  renderFitScatter(analysis);
  renderFitTimeSeries(analysis);
  renderFitHistogram(analysis);
  renderLapBarChart(currentFitData.laps, env, config);
}

function isUsableRecord(rec, cfg) {
  if (rec.speed == null || rec.power == null) return false;
  const v_kmh = rec.speed * 3.6;
  const p     = rec.power;
  const grade = rec.grade || 0;
  if (!isFinite(v_kmh) || v_kmh < cfg.minSpeedKmh || v_kmh > cfg.maxSpeedKmh) return false;
  if (!isFinite(p)     || p < cfg.minPowerW     || p > cfg.maxPowerW)         return false;
  if (!isFinite(grade) || Math.abs(grade) > cfg.maxAbsGrade)                  return false;
  return true;
}

// FIX #4 + #5 + #8 + #9: proper sin/cos, acceleration, per-sample rho, rotational inertia
function computeCdAForRecord(rec, prevRec, env) {
  const v_g   = rec.speed;
  const v_air = Math.max(0, v_g + env.windMs);
  if (v_g <= 0 || v_air <= 0) return NaN;

  const grade    = rec.grade || 0;
  const cosTheta = 1 / Math.sqrt(1 + grade * grade);
  const sinTheta = grade * cosTheta;   // FIX #4: proper sin(theta) from grade
  const m   = env.totalMass;
  const g   = env.g;
  const crr = env.crr;
  const powerAtWheel = env.powerAtWheelFactor * rec.power;

  // FIX #8: per-sample air density from FIT altitude when available
  // Falls back to the constant UI-entered rho if record has no altitude
  let rho = env.rho;
  if (rec.altitude != null && isFinite(rec.altitude) && !env.pressureOverride) {
    const localRho = computeAirDensity(rec.altitude, env.tempC, env.rhPct, 0);
    rho = localRho.rho;
  }

  const pRoll  = g * m * crr * cosTheta * v_g;
  const pClimb = g * m * sinTheta * v_g;   // FIX #4

  // FIX #5 + #9: kinetic power with rotational inertia (effective mass ≈ 1.04×)
  // Wheel rotational KE adds ~4% to translational inertia for acceleration terms
  let pKinetic = 0;
  if (prevRec && prevRec.speed != null && prevRec.t && rec.t) {
    const dt = (rec.t - prevRec.t) / 1000;
    if (dt > 0 && dt < 5) {
      const m_eff = m * (env.kineticMassFactor || 1.04);
      pKinetic = 0.5 * m_eff * (v_g * v_g - prevRec.speed * prevRec.speed) / dt;
    }
  }

  const pAero = powerAtWheel - pRoll - pClimb - pKinetic;
  const denom = 0.5 * rho * v_air * v_air * v_g;

  if (denom <= 0 || pAero <= 0) return NaN;
  return pAero / denom;
}

// ── Out-and-back wind solve ────────────────────────────────────────────
// A fixed wind (default 0) cannot cancel a real one: every second ridden
// with the wind behind reads low, every second into it reads high, and the
// median of the two piles leans to the headwind side by more the stronger
// the wind. On an out-and-back the two directions see the same wind with
// opposite sign, so it can be solved: find the along-road wind w for which
// both directions give the same CdA. Energy sums, not medians:
//   CdA_A(w) = Σ P_aero / Σ ½ρ(v − w)²v   (direction A, w = tailwind for A)
//   CdA_B(w) = Σ P_aero / Σ ½ρ(v + w)²v
// P_aero is wheel power minus rolling, climbing and acceleration, so the
// grade and speed changes of a pass cancel over the pass.
// minCover: share of ALL fast samples that must sit in the two cones; a
// loop spreads its headings (a circle scores ~0.4, the dam test 0.73).
// Altimeter drift: a barometric altimeter creeps with weather and heat, so
// it adds a false climb with the SAME sign in both directions. The real road
// climbs one way exactly as much as it drops the other way, so the climb is
// set equal and opposite: road grade = (gA − gB) / 2, and the common part
// (gA + gB) / 2 is drift. maxDriftGrade: a common part above 0.3 % (3 m per
// km) is not drift: the two groups are probably not the same stretch of
// road (or the altimeter jumped), and the solve refuses ("drift") rather
// than headline a value built on heights it cannot trust (Fable, 26 Nov
// 2026: 0.35 % drift on a true 0.230 solved to 0.190).
// maxAccel (m/s per second): a speed change faster than 8 m/s per second
// (0.8 g) cannot be ridden, so it is a sensor dropout or spike, and that
// second books no speeding-up / slowing-down power. The second still counts
// otherwise. Without it, the second after a dropout to 0 booked a 0 -> 40
// km/h jump as ~6 kJ that nothing cancelled (Fable, 27 Nov 2026: 3 dropouts
// moved a 0.235 lap set to 0.219). Smaller jumps are left alone on purpose:
// the energy sum cancels them between seconds that touch, and every attempt
// to judge them (skipping seconds, a median) moved clean rides with coasting
// or hard corners. Not covered: a sensor that comes back in small steps
// (0, 30, then 40 km/h) or reads wrong for many seconds.
// Same road / same hour / flat (as the Grepiac ride page, 26 Nov 2026):
//   sameRoadM, sameRoadKeep: a second counts only if the other direction
//     passed within 40 m; at least 40 % of each direction must survive.
//     Out on one road and home on another solved to nonsense (0.296 → 0.445).
//   maxApartMin: the two directions' mean times within 30 min, or the wind
//     may have changed between them.
//   minFlatShare: at least 70 % of the seconds at |grade| ≤ 1 %. On a
//     rolling road the slow climbs drop out (< 24 km/h) and the fast
//     descents stay, so the climbs no longer cancel and the drift step
//     throws away real climbing.
const WIND_SOLVE = { minKmh: 24, halfWindowS: 5, coneDeg: 35, minPerSide: 60, minShare: 0.25, minCover: 0.6, maxDriftGrade: 0.003,
                     sameRoadM: 40, sameRoadKeep: 0.4, shortLegKeep: 0.8, maxApartMin: 30, minFlatShare: 0.7, maxAccel: 8 };

function _bearingDeg(a, b) {
  const la1 = a.lat * Math.PI / 180, la2 = b.lat * Math.PI / 180;
  const dLo = (b.lng - a.lng) * Math.PI / 180;
  const y = Math.sin(dLo) * Math.cos(la2);
  const x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dLo);
  return ((Math.atan2(y, x) * 180 / Math.PI) + 360) % 360;
}

function windSolveSample(records, i, prevRec, env) {
  const rec = records[i];
  if (rec.speed == null || rec.speed * 3.6 < WIND_SOLVE.minKmh || rec.t == null) return null;
  // Heading over ±5 records, only when they are close in time (a lap-mode
  // record list jumps between laps).
  const a = records[Math.max(0, i - WIND_SOLVE.halfWindowS)];
  const b = records[Math.min(records.length - 1, i + WIND_SOLVE.halfWindowS)];
  if (!a || !b || a.lat == null || b.lat == null || a.lng == null || b.lng == null) return null;
  if (!a.t || !b.t || Math.abs(b.t - a.t) > 4000 * WIND_SOLVE.halfWindowS) return null;
  if (a.lat === b.lat && a.lng === b.lng) return null;
  const v = rec.speed;
  const grade = rec.grade || 0;
  const cosT = 1 / Math.sqrt(1 + grade * grade);
  const sinT = grade * cosT;
  let pK = 0;
  if (prevRec && prevRec.speed != null && prevRec.t) {
    const dt = (rec.t - prevRec.t) / 1000;
    if (dt > 0 && dt < 5 && Math.abs(v - prevRec.speed) / dt <= WIND_SOLVE.maxAccel) pK = 0.5 * env.totalMass * (env.kineticMassFactor || 1.04) * (v * v - prevRec.speed * prevRec.speed) / dt;
  }
  const mg = env.g * env.totalMass;
  const climbW = mg * sinT * v;
  const pAero = env.powerAtWheelFactor * rec.power
    - mg * env.crr * cosT * v
    - climbW - pK;
  let rho = env.rho;
  if (rec.altitude != null && isFinite(rec.altitude) && !env.pressureOverride) {
    rho = computeAirDensity(rec.altitude, env.tempC, env.rhPct, 0).rho;
  }
  // vz = climb rate (m/s); climbW lets the solve swap in the drift-free climb.
  const lat = rec.lat != null ? rec.lat : (a.lat + b.lat) / 2;
  const lng = rec.lng != null ? rec.lng : (a.lng + b.lng) / 2;
  // ds = metres covered this sample (v × seconds since the last record;
  // 1 s when that is unknown or a gap), for the drift text only.
  let dtS = 1;
  if (prevRec && prevRec.t) { const d = (rec.t - prevRec.t) / 1000; if (d > 0 && d < 5) dtS = d; }
  return { bearing: _bearingDeg(a, b), v, pAero, rho, climbW, vz: sinT * v, mg,
           lat, lng, t: +rec.t, grade, ds: v * dtS };
}

function collectWindSamples(records, env, cfg) {
  const out = [];
  for (let i = 0; i < records.length; i++) {
    if (!isUsableRecord(records[i], cfg)) continue;
    const x = windSolveSample(records, i, i > 0 ? records[i - 1] : null, env);
    if (x) out.push(x);
  }
  return out;
}

// A solved result, or null when the solve does not apply / failed.
function solvedCdA(ws) {
  return (ws && !ws.failed && isFinite(ws.cda)) ? ws.cda : null;
}

// Road axis (mean of doubled bearings, so 280° and 100° agree) and the
// samples inside the two ±coneDeg cones along it.
function _splitCones(samples) {
  let c2 = 0, s2 = 0;
  samples.forEach(x => { const r = 2 * x.bearing * Math.PI / 180; c2 += Math.cos(r); s2 += Math.sin(r); });
  const axis = ((Math.atan2(s2, c2) * 180 / Math.PI) / 2 + 360) % 360;
  const off = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  const A = samples.filter(x => off(x.bearing, axis) <= WIND_SOLVE.coneDeg);
  const B = samples.filter(x => off(x.bearing, axis + 180) <= WIND_SOLVE.coneDeg);
  return { axis, A, B };
}

// Route shape, for the note shown when the wind is NOT solved:
//   "loop"     headings spread round (a circle, a square, a mixed route):
//              the wind cannot be solved, but over whole laps it mostly
//              evens out (a circle at 4 m/s read 0.233 for a true 0.230).
//   "one_way"  nearly all of it one direction on one line: no second
//              direction to solve against, so the result rests on the wind
//              typed in. perMs = CdA change per 1 m/s of along-road wind
//              (a one-way test in 2 m/s read 0.16 / 0.33 for 0.230).
//   "out_and_back" both ways: the solve applies (or failed on its own).
//   "too_few"  not enough fast samples to say.
function describeHeadings(samples) {
  if (!samples || samples.length < 2 * WIND_SOLVE.minPerSide) return { shape: "too_few" };
  const { axis, A, B } = _splitCones(samples);
  const both = A.length + B.length;
  if (both / samples.length < WIND_SOLVE.minCover) return { shape: "loop", cover: both / samples.length };
  const small = Math.min(A.length, B.length);
  if (small < WIND_SOLVE.minPerSide || small / both < WIND_SOLVE.minShare) {
    const main = A.length >= B.length ? A : B;
    const p = main.reduce((t, x) => t + x.pAero, 0);
    const drag = w => main.reduce((t, x) => { const u = x.v - w; return t + 0.5 * x.rho * u * Math.abs(u) * x.v; }, 0);
    const perMs = (p > 0 && drag(1) > 0 && drag(-1) > 0) ? Math.abs(p / drag(1) - p / drag(-1)) / 2 : null;
    return { shape: "one_way", perMs, bearing: main === A ? axis : (axis + 180) % 360 };
  }
  return { shape: "out_and_back" };
}

// Keep the seconds of each direction that pass within `m` metres of a
// second of the other direction (grid of m-sized cells, 3×3 lookup).
function _sameRoad(A, B, m) {
  const ref = A[0];
  const kx = 111320 * Math.cos(ref.lat * Math.PI / 180), ky = 111320;
  const xy = s => [(s.lng - ref.lng) * kx, (s.lat - ref.lat) * ky];
  const grid = new Map();
  const key = (i, j) => i + "," + j;
  B.forEach((s, k) => {
    const [x, y] = xy(s); const i = Math.floor(x / m), j = Math.floor(y / m);
    const c = key(i, j); if (!grid.has(c)) grid.set(c, []); grid.get(c).push([x, y, k]);
  });
  const keepB = new Uint8Array(B.length);
  const keptA = A.filter(s => {
    const [x, y] = xy(s); const i = Math.floor(x / m), j = Math.floor(y / m);
    let hit = false;
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      const cell = grid.get(key(i + di, j + dj)); if (!cell) continue;
      for (const [bx, by, k] of cell) if ((bx - x) ** 2 + (by - y) ** 2 <= m * m) { keepB[k] = 1; hit = true; }
    }
    return hit;
  });
  return { A: keptA, B: B.filter((_, k) => keepB[k]) };
}

function solveOutAndBackWind(samples) {
  if (!samples || samples.length < 2 * WIND_SOLVE.minPerSide) return null;
  const split = _splitCones(samples);
  const axis = split.axis;
  let A = split.A, B = split.B;
  let both = A.length + B.length;
  if (A.length < WIND_SOLVE.minPerSide || B.length < WIND_SOLVE.minPerSide) return null;
  if (A.length / both < WIND_SOLVE.minShare || B.length / both < WIND_SOLVE.minShare) return null;
  if (both / samples.length < WIND_SOLVE.minCover) return null;
  // Same road: both ways along one line, not out on one road and back on another.
  const onRoad = _sameRoad(A, B, WIND_SOLVE.sameRoadM);
  const fail = reason => ({ failed: reason, nA: A.length, nB: B.length });
  // One direction kept almost whole and the other not: the same road, but
  // one leg is much shorter (out the whole way, back part of it). Neither
  // kept: out on one road, home on another.
  // short_leg needs the SHORTER direction (fewer seconds) to lie almost
  // whole on the longer one's road (shortLegKeep, 0.8; a real short return
  // keeps 1.00) — otherwise it is another road, or two partial passes.
  const keptA = onRoad.A.length / A.length, keptB = onRoad.B.length / B.length;
  if (keptA < WIND_SOLVE.sameRoadKeep || keptB < WIND_SOLVE.sameRoadKeep) {
    const keptShort = A.length <= B.length ? keptA : keptB;
    return fail(keptShort >= WIND_SOLVE.shortLegKeep ? "short_leg" : "other_road");
  }
  A = onRoad.A; B = onRoad.B; both = A.length + B.length;
  // Both kept enough of themselves, but the shared stretch is too short
  // (or too lopsided) to solve.
  if (A.length < WIND_SOLVE.minPerSide || B.length < WIND_SOLVE.minPerSide ||
      A.length / both < WIND_SOLVE.minShare || B.length / both < WIND_SOLVE.minShare) return fail("short_overlap");
  // Same hour: the wind must be the same wind both ways.
  const meanT = L => L.reduce((t, x) => t + x.t, 0) / L.length;
  if (isFinite(meanT(A)) && isFinite(meanT(B)) && Math.abs(meanT(A) - meanT(B)) > WIND_SOLVE.maxApartMin * 60000) return fail("time_apart");
  // Flat: see WIND_SOLVE.
  const flat = A.concat(B).filter(x => Math.abs(x.grade || 0) <= 0.01).length;
  if (flat / both < WIND_SOLVE.minFlatShare) return fail("rolling");
  const sum = (L, fn) => L.reduce((t, x) => t + fn(x), 0);
  let pA = sum(A, x => x.pAero), pB = sum(B, x => x.pAero);
  // Altimeter drift (see WIND_SOLVE). Grades are distance-weighted, so the
  // two groups may hold different numbers of samples.
  const dA = sum(A, x => x.v), dB = sum(B, x => x.v);
  const gA = dA > 0 ? sum(A, x => x.vz) / dA : 0;
  const gB = dB > 0 ? sum(B, x => x.vz) / dB : 0;
  const common = (gA + gB) / 2, road = (gA - gB) / 2;
  // falseClimbM in metres: dA, dB are per-sample sums (metres only at 1 Hz).
  const metres = sum(A, x => x.ds || x.v) + sum(B, x => x.ds || x.v);
  // apartGrade: how far the two directions are from equal and opposite.
  const drift = { applied: false, falseClimbM: common * metres, roadGrade: road, commonGrade: common, apartGrade: gA + gB };
  if (Math.abs(common) > WIND_SOLVE.maxDriftGrade) {
    return { failed: "drift", nA: A.length, nB: B.length, apartGrade: gA + gB, commonGrade: common };
  }
  const mg = A[0].mg;
  pA += sum(A, x => x.climbW) - mg * road * dA;
  pB += sum(B, x => x.climbW) + mg * road * dB;
  drift.applied = true;
  if (pA <= 0 || pB <= 0) return { failed: "no_power", nA: A.length, nB: B.length };
  // Signed drag, (v − w)|v − w|: a tailwind faster than the rider pushes.
  // Coming out of a turn with a strong wind behind, a few samples are.
  const dragA = w => A.reduce((t, x) => { const u = x.v - w; return t + 0.5 * x.rho * u * Math.abs(u) * x.v; }, 0);
  const dragB = w => B.reduce((t, x) => { const u = x.v + w; return t + 0.5 * x.rho * u * Math.abs(u) * x.v; }, 0);
  const cdaA = w => pA / dragA(w);
  const cdaB = w => pB / dragB(w);
  // CdA_A = CdA_B  <=>  f(w) = pA·dragB(w) − pB·dragA(w) = 0; f rises with w.
  const f = w => pA * dragB(w) - pB * dragA(w);
  let vMax = 0;
  for (const x of A) if (x.v > vMax) vMax = x.v;
  for (const x of B) if (x.v > vMax) vMax = x.v;
  let lo = -vMax, hi = vMax;
  if (f(lo) > 0 || f(hi) < 0) {
    return { failed: "no_crossing", nA: A.length, nB: B.length };   // both ways ridden, no wind fits
  }
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < 0) lo = mid; else hi = mid;
  }
  const w = (lo + hi) / 2;
  if (!(dragA(w) > 0) || !(dragB(w) > 0)) return { failed: "no_crossing", nA: A.length, nB: B.length };
  // Report the wind as blowing TOWARDS the tailwind direction.
  const tailBearing = w >= 0 ? axis : (axis + 180) % 360;
  return {
    cda: (cdaA(w) + cdaB(w)) / 2,
    windMs: Math.abs(w),
    tailwindBearing: tailBearing,
    axis: axis,
    nA: A.length, nB: B.length,
    cdaNoWindA: cdaA(0), cdaNoWindB: cdaB(0),
    drift: drift
  };
}

function _compass(deg) {
  const n = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return n[Math.round(((deg % 360) + 360) % 360 / 45) % 8];
}

function analyseCdAFromRecords(records, env, cfg, windRecords) {
  const cdasAll      = [];
  const raceFlat     = [];
  const climbRelaxed = [];
  const transPoints  = [];       // FIX #7: "transition" grade 1-2%
  const points       = [];

  // Ghibli sensor data (same filters as calculated CdA)
  const gibliPoints    = [];
  const gibliCdaAll    = [];
  const gibliRaceFlat  = [];
  let hasGhibli = false;

  // Out-and-back wind solve (Fred, 25 Nov 2026: the median of seconds with
  // one fixed wind read 0.24-0.26 on a 0.223-0.233 test and ranked two
  // suits the wrong way round, because the wind changed between them).
  // windRecords: the unsmoothed records (see the caller); without them the
  // records given are used.
  const windSamples = collectWindSamples(windRecords || records, env, cfg);

  // Power breakdown accumulators
  let sumPTotal = 0, sumPRoll = 0, sumPClimb = 0, sumPKinetic = 0, sumPAero = 0;
  let nPower = 0;

  // Detect if file has any Ghibli data
  for (let i = 0; i < Math.min(records.length, 100); i++) {
    if (records[i].gibliCode != null) { hasGhibli = true; break; }
  }

  for (let i = 0; i < records.length; i++) {
    const rec = records[i];
    if (!isUsableRecord(rec, cfg)) continue;

    const prevRec = (i > 0) ? records[i - 1] : null;   // FIX #5
    const cda = computeCdAForRecord(rec, prevRec, env);

    const v_kmh   = rec.speed * 3.6;
    const grade   = rec.grade || 0;
    const absGrade = Math.abs(grade);

    // FIX #7: explicit transition category instead of silent "other"
    // Uphill only: above 24 km/h a slope of 2 % is nearly always down, and
    // those seconds became the CdA "for climbing" (calculators audit CT-40).
    const cat = (absGrade <= 0.01) ? "race"
              : (absGrade <= 0.02) ? "transition"
              : (grade > 0) ? "climb" : "descent";

    // Collect Ghibli CdA — use same speed/power/grade filters for apple-to-apple
    // Ghibli code 1 = valid sensor reading
    if (hasGhibli && rec.gibliCdA != null && rec.gibliCode === 1) {
      const gCdA = rec.gibliCdA;
      if (isFinite(gCdA) && gCdA >= cfg.minCdA && gCdA <= cfg.maxCdA) {
        gibliCdaAll.push(gCdA);
        if (cat === "race") gibliRaceFlat.push({ cda: gCdA, v_kmh });
        if (gibliPoints.length < 4000) {
          gibliPoints.push({
            cda: gCdA, v_kmh, cat,
            grade: grade,
            power: rec.power,
            t: rec.t,
            yaw: rec.gibliYaw,
            wind: rec.gibliWind
          });
        }
      }
    }

    if (!isFinite(cda) || cda < cfg.minCdA || cda > cfg.maxCdA) continue;

    cdasAll.push(cda);
    if (cat === "race")       raceFlat.push({ cda, v_kmh });
    if (cat === "climb")      climbRelaxed.push({ cda, v_kmh });
    if (cat === "transition") transPoints.push({ cda, v_kmh });

    // Power breakdown (recompute components for accumulation)
    const v_g = rec.speed;
    const v_air = Math.max(0, v_g + env.windMs);
    const cosT = 1 / Math.sqrt(1 + grade * grade);
    const sinT = grade * cosT;
    const pWheel = env.powerAtWheelFactor * rec.power;
    const pR = env.g * env.totalMass * env.crr * cosT * v_g;
    const pC = env.g * env.totalMass * sinT * v_g;
    let pK = 0;
    if (prevRec && prevRec.speed != null && prevRec.t && rec.t) {
      const dt = (rec.t - prevRec.t) / 1000;
      if (dt > 0 && dt < 5) {
        const mEff = env.totalMass * (env.kineticMassFactor || 1.04);
        pK = 0.5 * mEff * (v_g * v_g - prevRec.speed * prevRec.speed) / dt;
      }
    }
    let rho = env.rho;
    if (rec.altitude != null && isFinite(rec.altitude) && !env.pressureOverride) {
      rho = computeAirDensity(rec.altitude, env.tempC, env.rhPct, 0).rho;
    }
    const pA = 0.5 * rho * v_air * v_air * v_g * cda;

    sumPTotal += pWheel; sumPRoll += pR; sumPClimb += pC;
    sumPKinetic += pK; sumPAero += pA; nPower++;

    if (points.length < 4000) {
      points.push({
        cda, v_kmh, cat,
        grade: grade,
        power: rec.power,
        t: rec.t
      });
    }
  }

  function summarise(list) {
    if (!list.length) return { n: 0, median: null, p25: null, p75: null, mad: null };
    const vals = list.map(x => x.cda).slice().sort((a, b) => a - b);
    const n      = vals.length;
    const median = vals[Math.floor(n * 0.5)];
    const p25    = vals[Math.floor(n * 0.25)];
    const p75    = vals[Math.floor(n * 0.75)];
    // MAD: median absolute deviation (robust spread measure)
    const deviations = vals.map(v => Math.abs(v - median)).sort((a, b) => a - b);
    const mad = deviations[Math.floor(n * 0.5)];
    return { n, median, p25, p75, mad };
  }

  const allSummary   = summarise(cdasAll.map(x => ({ cda: x })));
  const raceSummary  = summarise(raceFlat);
  const climbSummary = summarise(climbRelaxed);
  const transSummary = summarise(transPoints);   // FIX #7

  function summariseHighSpeed(list, minSpeed) {
    const filtered = list.filter(p => p.v_kmh >= minSpeed);
    if (!filtered.length) return { n: 0, median: null, p25: null, p75: null, mad: null };
    return summarise(filtered);
  }

  const raceHigh24 = summariseHighSpeed(raceFlat, 24);
  const raceHigh30 = summariseHighSpeed(raceFlat, 30);
  const raceHigh35 = summariseHighSpeed(raceFlat, 35);
  const raceHigh40 = summariseHighSpeed(raceFlat, 40);
  const raceHigh45 = summariseHighSpeed(raceFlat, 45);
  const climbHigh  = summariseHighSpeed(climbRelaxed, 24);

  // Power breakdown averages
  const powerBreakdown = nPower ? {
    avgTotal:   sumPTotal / nPower,
    avgRoll:    sumPRoll / nPower,
    avgClimb:   sumPClimb / nPower,
    avgKinetic: sumPKinetic / nPower,
    avgAero:    sumPAero / nPower
  } : null;

  // Data quality score (0-100) based on sample count + spread consistency
  function qualityScore(summary) {
    if (!summary || !summary.n || summary.median == null) return null;
    // Component 1: sample count (more samples = more confidence)
    const countScore = Math.min(summary.n / 500, 1) * 40;  // max 40 pts at 500+ samples
    // Component 2: IQR tightness relative to median (smaller = better)
    const iqr = (summary.p75 || 0) - (summary.p25 || 0);
    const iqrRatio = summary.median > 0 ? iqr / summary.median : 1;
    const spreadScore = Math.max(0, 1 - iqrRatio / 0.8) * 40;  // max 40 pts when IQR/median < ~10%
    // Component 3: MAD tightness (smaller = better)
    const madRatio = (summary.mad != null && summary.median > 0) ? summary.mad / summary.median : 0.5;
    const madScore = Math.max(0, 1 - madRatio / 0.4) * 20;  // max 20 pts
    return Math.round(countScore + spreadScore + madScore);
  }

  // Ghibli summaries (same summarise function)
  const gibliAllSummary  = summarise(gibliCdaAll.map(x => ({ cda: x })));
  const gibliRaceSummary = summarise(gibliRaceFlat);
  const gibliRaceHigh24  = summariseHighSpeed(gibliRaceFlat, 24);
  const gibliRaceHigh30  = summariseHighSpeed(gibliRaceFlat, 30);

  return {
    countAll: cdasAll.length,
    windSolve: solveOutAndBackWind(windSamples),
    headingShape: describeHeadings(windSamples),
    allSummary,
    raceSummary,
    climbSummary,
    transSummary,
    raceHigh24,
    raceHigh30,
    raceHigh35,
    raceHigh40,
    raceHigh45,
    climbHigh,
    points,
    powerBreakdown,
    qualityScore: qualityScore(raceHigh24.n ? raceHigh24 : raceSummary),
    // Ghibli sensor data
    hasGhibli,
    gibliPoints,
    gibliCountAll: gibliCdaAll.length,
    gibliAllSummary,
    gibliRaceSummary,
    gibliRaceHigh24,
    gibliRaceHigh30
  };
}

function renderFitAnalysis(a, summaryEl, statsTable, statsBody) {
  function fmt(v, digits) {
    return (v == null || !isFinite(v)) ? "\u2013" : v.toFixed(digits);
  }

  if (!a || !a.countAll) {
    summaryEl.textContent = "No usable samples after filtering.";
    statsTable.style.display = "none";
    statsBody.innerHTML = "";
    return;
  }

  const medianRace = a.raceHigh24.median ?? a.raceSummary.median;
  const ws = (a.windSolve && !a.windSolve.failed) ? a.windSolve : null;
  const wsFailed = (a.windSolve && a.windSolve.failed) ? a.windSolve : null;
  const estRace  = ws ? ws.cda : medianRace;
  const estClimb = a.climbHigh.median  ?? a.climbSummary.median;

  // Data quality badge
  let qualityBadge = "";
  if (a.qualityScore != null) {
    const qs = a.qualityScore;
    const qColor = qs >= 70 ? "#27ae60" : qs >= 40 ? "#f39c12" : "#c0392b";
    const qLabel = qs >= 70 ? "Good" : qs >= 40 ? "Fair" : "Low";
    qualityBadge = ` <span style="display:inline-block;padding:2px 8px;border-radius:10px;` +
      `font-size:0.8em;font-weight:700;color:#fff;background:${qColor};" ` +
      `title="Data quality score ${qs}/100 — based on sample count, IQR tightness, and MAD spread">` +
      `${qLabel} (${qs}/100)</span>`;
  }

  let html = ws
    ? `Estimated <strong>racing CdA</strong> (two opposite directions, wind solved): <strong>${fmt(estRace, 3)}</strong><br>` +
      `<span style="font-size:0.9em;color:#555;">Wind along the road \u2248 ${fmt(ws.windMs, 1)} m/s (${fmt(ws.windMs * 3.6, 1)} km/h), ` +
      `behind you riding ${_compass(ws.tailwindBearing)} (${fmt(ws.tailwindBearing, 0)}\u00b0). ` +
      `${ws.nA} + ${ws.nB} samples at \u226524 km/h, one group each way. ` +
      (ws.drift && ws.drift.applied
        ? `Altimeter drift removed: ${fmt(Math.abs(ws.drift.falseClimbM), 1)} m of false ${ws.drift.falseClimbM >= 0 ? "climb" : "drop"}; ` +
          (Math.abs(ws.drift.roadGrade) < 0.0005
            ? `the road itself is flat (under 0.05 %). `
            : `the road itself climbs ${fmt(Math.abs(ws.drift.roadGrade) * 100, 2)} % one way. `)
        : "") +
      `Without the wind solve, the median of seconds reads ${fmt(medianRace, 3)}${qualityBadge}` +
      `${Math.abs(getEnvParamsForSamples().windMs) > 0.05 ? " (the wind you entered is not used for the solved value)" : ""}. ` +
      `Weight and Crr still matter: a wrong Crr moves this value as much as the median.</span><br>` +
      (a.wholeFile && a.lapCount > 1
        ? `<span style="font-size:0.85em;color:#b9770e;font-style:italic;">Whole file: every second on this road counts, whatever your position. ` +
          `If you warmed up, cooled down or sat up on it, switch to lap mode and tick only the test laps.</span><br>`
        : "")
    : `Estimated <strong>racing CdA</strong> (flat, \u226524 km/h where available): <strong>${fmt(estRace, 3)}</strong>${qualityBadge}<br>` +
      (wsFailed
        ? `<span style="font-size:0.85em;color:#c0392b;font-style:italic;">\u26a0 ` +
          ({
            other_road: `This ride goes both ways, but not along the same stretch of road (under ${Math.round(WIND_SOLVE.sameRoadKeep * 100)} % of each direction passes within ${WIND_SOLVE.sameRoadM} m of the other), so the wind is not solved.`,
            short_leg: `This ride goes both ways along the same road, but the two directions overlap on less than ${Math.round(WIND_SOLVE.sameRoadKeep * 100)} % of the longer one: one leg is much shorter than the other, so the wind is not solved. Ride back the whole way, or tick only laps that cover the same stretch both ways.`,
            short_overlap: `This ride goes both ways along the same road, but the stretch ridden both ways is too short or too lopsided (under ${WIND_SOLVE.minPerSide} fast seconds, or under ${Math.round(WIND_SOLVE.minShare * 100)} % of them, one way), so the wind is not solved.`,
            drift: `The two directions do not climb equal and opposite: the altimeter would have drifted ${fmt(Math.abs(wsFailed.commonGrade || 0) * 100, 2)} % (the limit is ${fmt(WIND_SOLVE.maxDriftGrade * 100, 1)} %, a few metres per km). It probably jumped or drifted fast, so the heights cannot be trusted and the wind is not solved.`,
            time_apart: `The two directions were ridden more than ${WIND_SOLVE.maxApartMin} minutes apart, so the wind may have changed between them; it is not solved.`,
            rolling: `Under ${Math.round(WIND_SOLVE.minFlatShare * 100)} % of the out-and-back seconds are flat (within \u00b11 %), so the wind is not solved: on a rolling road the slow climbs drop out and the climbing no longer cancels.`
          }[wsFailed.failed] || `This ride goes both ways along one road, but no steady wind fits the two directions (${wsFailed.nA} + ${wsFailed.nB} samples).`) +
          ` The value above is the median of seconds; it assumes the wind you entered and can be far off in strong or gusty wind.</span><br>`
        : (a.headingShape && a.headingShape.shape === "one_way")
          ? `<span style="font-size:0.85em;color:#c0392b;font-style:italic;">⚠ This ride goes one way only (riding ${_compass(a.headingShape.bearing)}), so the wind cannot be solved. ` +
            `The value assumes the wind you entered` +
            (a.headingShape.perMs != null
              ? `; each 1 m/s (3.6 km/h) of wind along the road moves it by about ${fmt(a.headingShape.perMs, 3)}`
              : "") +
            `. Test in calm air, or ride back along the same road.</span><br>`
          : (a.headingShape && a.headingShape.shape === "loop")
            ? `<span style="font-size:0.85em;color:#555;font-style:italic;">Loop or mixed route: the wind cannot be solved, but over whole laps it mostly evens out. ` +
              `Use whole laps and a calm day; a gusty or changing wind still shows up.</span><br>`
            : "");
  html +=
    `Estimated <strong>climbing / relaxed CdA</strong>: <strong>${fmt(estClimb, 3)}</strong><br>` +
    `<span style="font-size:0.9em;color:#555;">${a.countAll} samples used after filtering. ` +
    `Race flat: ${a.raceSummary.n}, transition: ${a.transSummary.n}, climb: ${a.climbSummary.n}.</span>`;

  // Ghibli sensor comparison
  if (a.hasGhibli) {
    const gRace = a.gibliRaceHigh24.median ?? a.gibliRaceSummary.median;
    const gAll  = a.gibliAllSummary.median;
    html += `<br><br><span style="display:inline-block;padding:3px 10px;border-radius:8px;background:#e8f5e9;border:1px solid #81c784;">` +
      `<strong style="color:#2e7d32;">Ghibli Sensor</strong> ` +
      `<span style="font-size:0.9em;">detected — ${a.gibliCountAll} valid readings (code=1)</span></span>`;
    html += `<br>Ghibli <strong>racing CdA</strong>: <strong>${fmt(gRace, 3)}</strong>`;
    if (estRace != null && gRace != null) {
      const diff = gRace - estRace;
      const pctDiff = ((diff / estRace) * 100);
      const sign = diff >= 0 ? "+" : "";
      const color = Math.abs(pctDiff) <= 3 ? "#27ae60" : Math.abs(pctDiff) <= 8 ? "#f39c12" : "#c0392b";
      html += ` <span style="color:${color};font-size:0.9em;font-weight:600;">` +
        `(${sign}${diff.toFixed(4)}, ${sign}${pctDiff.toFixed(1)}% vs calculated)</span>`;
    }
    html += `<br><span style="font-size:0.85em;color:#555;">Same speed/power/grade filters applied to both. ` +
      `Ghibli samples: ${a.gibliCountAll} (valid code=1 only).</span>`;
  }

  // Power breakdown
  if (a.powerBreakdown) {
    const pb = a.powerBreakdown;
    const total = pb.avgTotal || 1;
    const pctAero = ((pb.avgAero / total) * 100).toFixed(0);
    const pctRoll = ((pb.avgRoll / total) * 100).toFixed(0);
    const pctClimb = ((pb.avgClimb / total) * 100).toFixed(0);
    const pctKin  = ((Math.abs(pb.avgKinetic) / total) * 100).toFixed(0);
    html += `<br><span style="font-size:0.88em;color:#555;">` +
      `<strong>Avg power split:</strong> ` +
      `Aero <strong>${pctAero}%</strong> (${pb.avgAero.toFixed(0)} W) · ` +
      `Rolling <strong>${pctRoll}%</strong> (${pb.avgRoll.toFixed(0)} W) · ` +
      `Climbing <strong>${pctClimb}%</strong> (${pb.avgClimb.toFixed(0)} W) · ` +
      `Accel <strong>${pctKin}%</strong> (${Math.abs(pb.avgKinetic).toFixed(0)} W)</span>`;
  }

  // Yaw warning when wind is significant
  const env = getEnvParamsForSamples();
  if (a.points.length && Math.abs(env.windMs) > 0.1) {
    const avgSpeed = a.points.reduce((s, p) => s + p.v_kmh, 0) / a.points.length;
    const avgSpeedMs = avgSpeed / 3.6;
    const windRatio = Math.abs(env.windMs) / avgSpeedMs;
    if (windRatio > 0.15) {
      html += `<br><span style="font-size:0.85em;color:#c0392b;font-style:italic;">` +
        `\u26a0 Wind is ${(windRatio * 100).toFixed(0)}% of avg ground speed. ` +
        `The reported CdA is an effective value at this yaw angle, not a zero-yaw tunnel value. ` +
        `CdA typically increases with yaw.</span>`;
    }
  }

  // Update the main CdA output element for the bridge save
  const cdaOutEl = document.getElementById("cda");
  const gRaceForSave = a.hasGhibli ? (a.gibliRaceHigh24.median ?? a.gibliRaceSummary.median) : null;

  if (a.hasGhibli && gRaceForSave != null && estRace != null) {
    // Add CdA source selector for saving
    html += `<br><br><div style="background:#f5f5f5;padding:10px 14px;border-radius:8px;border:1px solid #ddd;">` +
      `<strong style="font-size:0.95em;">Which CdA value to save?</strong><br>` +
      `<label style="display:inline-block;margin:6px 16px 0 0;cursor:pointer;">` +
        `<input type="radio" name="cdaSource" value="calculated" checked ` +
        `onchange="document.getElementById('cda').textContent='${fmt(estRace,4)}';` +
        `document.getElementById('cdaSourceType').value='calculated';"> ` +
        `Calculated: <strong>${fmt(estRace, 3)}</strong></label>` +
      `<label style="display:inline-block;margin:6px 16px 0 0;cursor:pointer;">` +
        `<input type="radio" name="cdaSource" value="ghibli" ` +
        `onchange="document.getElementById('cda').textContent='${fmt(gRaceForSave,4)}';` +
        `document.getElementById('cdaSourceType').value='ghibli';"> ` +
        `<span style="color:#2e7d32;">Ghibli: <strong>${fmt(gRaceForSave, 3)}</strong></span></label>` +
      `<input type="hidden" id="cdaSourceType" value="calculated">` +
      `<input type="hidden" id="cdaGhibliValue" value="${fmt(gRaceForSave, 4)}">` +
      `<input type="hidden" id="cdaCalcValue" value="${fmt(estRace, 4)}">` +
      `</div>`;

    // Default to calculated
    if (cdaOutEl) cdaOutEl.textContent = fmt(estRace, 4);
  } else if (estRace != null) {
    if (cdaOutEl) cdaOutEl.textContent = fmt(estRace, 4);
  }

  summaryEl.innerHTML = html;

  const rows = [];
  if (ws) rows.push({ label: "Wind-solved (energy, both directions)", s: { n: ws.nA + ws.nB, median: ws.cda, p25: null, p75: null }, note: `not a median; wind ${fmt(ws.windMs, 1)} m/s along the road` });
  rows.push(
    { label: "All usable",                 s: a.allSummary,    note: "all grades" },
    { label: "Race / flat",               s: a.raceSummary,   note: "|grade| \u2264 1%" },
    { label: "Race / flat, \u226524 km/h",     s: a.raceHigh24,    note: "subset of race" },
    { label: "Race / flat, \u226530 km/h",     s: a.raceHigh30,    note: "subset of race" },
    { label: "Race / flat, \u226535 km/h",     s: a.raceHigh35,    note: "subset of race" },
    { label: "Race / flat, \u226540 km/h",     s: a.raceHigh40,    note: "subset of race" },
    { label: "Race / flat, \u226545 km/h",     s: a.raceHigh45,    note: "subset of race" },
    { label: "Transition",                s: a.transSummary,  note: "1% < |grade| \u2264 2%" },
    { label: "Climb / relaxed",           s: a.climbSummary,  note: "uphill, grade > 2%" },
    { label: "Climb / relaxed, \u226524 km/h", s: a.climbHigh,     note: "subset of climb" }
  );

  // Add Ghibli rows if sensor data present
  if (a.hasGhibli && a.gibliCountAll > 0) {
    rows.push(
      { label: "\u2014", s: { n: 0, median: null, p25: null, p75: null }, note: "", isSeparator: true },
      { label: "Ghibli \u2014 All usable",            s: a.gibliAllSummary,   note: "Ghibli sensor, code=1", isGhibli: true },
      { label: "Ghibli \u2014 Race / flat",           s: a.gibliRaceSummary,  note: "Ghibli, |grade| \u2264 1%", isGhibli: true },
      { label: "Ghibli \u2014 Race \u226524 km/h",    s: a.gibliRaceHigh24,   note: "Ghibli, flat + fast", isGhibli: true },
      { label: "Ghibli \u2014 Race \u226530 km/h",    s: a.gibliRaceHigh30,   note: "Ghibli, flat + faster", isGhibli: true }
    );
  }

  statsBody.innerHTML = "";
  rows.forEach(r => {
    if (r.isSeparator) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="5" style="border-top:2px solid #81c784;padding:2px;"></td>`;
      statsBody.appendChild(tr);
      return;
    }
    const tr = document.createElement("tr");
    if (r.isGhibli) {
      tr.style.background = "#f1f8e9";
    }
    tr.innerHTML = `
      <td>${r.isGhibli ? '<span style="color:#2e7d32;font-weight:600;">' + r.label + '</span>' : r.label}</td>
      <td>${r.s.n}</td>
      <td>${r.isGhibli ? '<strong style="color:#2e7d32;">' + fmt(r.s.median, 3) + '</strong>' : fmt(r.s.median, 3)}</td>
      <td>${fmt(r.s.p25, 3)} \u2013 ${fmt(r.s.p75, 3)}</td>
      <td>${r.note}</td>
    `;
    statsBody.appendChild(tr);
  });
  statsTable.style.display = "table";
}

function renderFitScatter(analysis) {
  const canvas = document.getElementById("fitScatter");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const points = analysis.points;

  // Build datasets with full metadata for tooltips
  function mapPts(list) {
    return list.map(p => ({
      x: p.v_kmh, y: p.cda,
      _grade: p.grade, _power: p.power
    }));
  }
  function mapGibliPts(list) {
    return list.map(p => ({
      x: p.v_kmh, y: p.cda,
      _grade: p.grade, _power: p.power,
      _yaw: p.yaw, _wind: p.wind
    }));
  }

  const racePoints  = mapPts(points.filter(p => p.cat === "race"));
  const transP      = mapPts(points.filter(p => p.cat === "transition"));
  const climbPoints = mapPts(points.filter(p => p.cat === "climb"));

  if (fitScatterChart) fitScatterChart.destroy();

  // Median CdA for the horizontal reference line
  const medianCdA = analysis.raceHigh24.median ?? analysis.raceSummary.median;

  // Build annotation for median line (if chartjs-plugin-annotation is not loaded, use a simple dataset)
  const datasets = [
    {
      label: "Race / flat",
      data: racePoints,
      pointRadius: 3,
      pointHoverRadius: 5,
      backgroundColor: "rgba(54,162,235,0.4)",
      borderColor: "rgba(54,162,235,0.7)"
    },
    {
      label: "Transition (1\u20132%)",
      data: transP,
      pointRadius: 3,
      pointHoverRadius: 5,
      backgroundColor: "rgba(255,206,86,0.4)",
      borderColor: "rgba(255,206,86,0.7)"
    },
    {
      label: "Climb / relaxed",
      data: climbPoints,
      pointRadius: 3,
      pointHoverRadius: 5,
      backgroundColor: "rgba(255,99,132,0.4)",
      borderColor: "rgba(255,99,132,0.7)"
    }
  ];

  // Ghibli sensor dataset — green, diamond-shaped, slightly larger
  if (analysis.hasGhibli && analysis.gibliPoints.length) {
    const gibliScatter = mapGibliPts(analysis.gibliPoints);
    datasets.push({
      label: "Ghibli sensor",
      data: gibliScatter,
      pointRadius: 4,
      pointHoverRadius: 6,
      pointStyle: "rectRot",
      backgroundColor: "rgba(46,125,50,0.5)",
      borderColor: "rgba(46,125,50,0.8)"
    });
  }

  // Median reference line as a line dataset spanning the speed range
  const allSpeedPts = [...points, ...(analysis.gibliPoints || [])];
  if (medianCdA != null && isFinite(medianCdA) && allSpeedPts.length) {
    const allSpeeds = allSpeedPts.map(p => p.v_kmh);
    const minSpd = Math.min(...allSpeeds);
    const maxSpd = Math.max(...allSpeeds);
    datasets.push({
      label: `Calc median ${medianCdA.toFixed(3)}`,
      data: [{ x: minSpd, y: medianCdA }, { x: maxSpd, y: medianCdA }],
      type: "line",
      borderColor: "rgba(0,0,0,0.5)",
      borderDash: [8, 4],
      borderWidth: 2,
      pointRadius: 0,
      fill: false
    });
  }

  // Ghibli median reference line (green dashed)
  if (analysis.hasGhibli) {
    const gibliMedian = analysis.gibliRaceHigh24.median ?? analysis.gibliRaceSummary.median;
    if (gibliMedian != null && isFinite(gibliMedian) && allSpeedPts.length) {
      const allSpeeds = allSpeedPts.map(p => p.v_kmh);
      const minSpd = Math.min(...allSpeeds);
      const maxSpd = Math.max(...allSpeeds);
      datasets.push({
        label: `Ghibli median ${gibliMedian.toFixed(3)}`,
        data: [{ x: minSpd, y: gibliMedian }, { x: maxSpd, y: gibliMedian }],
        type: "line",
        borderColor: "rgba(46,125,50,0.7)",
        borderDash: [8, 4],
        borderWidth: 2,
        pointRadius: 0,
        fill: false
      });
    }
  }

  // Zoom plugin config
  const zoomOpts = (typeof Chart !== "undefined" && Chart.registry &&
    Chart.registry.plugins.get("zoom"))
    ? {
        zoom: {
          wheel: { enabled: true },
          pinch: { enabled: true },
          mode: "xy"
        },
        pan: {
          enabled: true,
          mode: "xy"
        }
      }
    : {};

  fitScatterChart = new Chart(ctx, {
    type: "scatter",
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          type: "linear",
          title: { display: true, text: "Speed (km/h)" },
          ticks: { stepSize: 5 }
        },
        y: {
          title: { display: true, text: "CdA" },
          suggestedMin: 0.15,
          suggestedMax: 0.5
        }
      },
      plugins: {
        legend: { position: "top" },
        tooltip: {
          callbacks: {
            label: (tipCtx) => {
              const raw = tipCtx.raw;
              if (!raw) return "";
              const parts = [` ${raw.x.toFixed(1)} km/h, CdA ${raw.y.toFixed(4)}`];
              if (raw._grade != null) parts.push(`grade ${(raw._grade * 100).toFixed(1)}%`);
              if (raw._power != null) parts.push(`${raw._power.toFixed(0)} W`);
              if (raw._yaw != null) parts.push(`yaw ${raw._yaw.toFixed(1)}\u00b0`);
              if (raw._wind != null) parts.push(`wind ${raw._wind.toFixed(1)} m/s`);
              return parts.join("  |  ");
            }
          }
        },
        ...zoomOpts
      }
    }
  });
}

// ---------- CDA OVER TIME CHART ----------
function renderFitTimeSeries(analysis) {
  const points = analysis.points;
  const canvas = document.getElementById("fitTimeSeries");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");

  if (fitTimeChart) fitTimeChart.destroy();

  // Filter points that have timestamps
  const timed = points.filter(p => p.t != null).sort((a, b) => a.t - b.t);
  if (!timed.length) return;

  const t0 = timed[0].t.getTime();

  const raceT  = timed.filter(p => p.cat === "race").map(p => ({
    x: (p.t.getTime() - t0) / 60000, y: p.cda
  }));
  const transT = timed.filter(p => p.cat === "transition").map(p => ({
    x: (p.t.getTime() - t0) / 60000, y: p.cda
  }));
  const climbT = timed.filter(p => p.cat === "climb").map(p => ({
    x: (p.t.getTime() - t0) / 60000, y: p.cda
  }));

  const zoomOpts = (typeof Chart !== "undefined" && Chart.registry &&
    Chart.registry.plugins.get("zoom"))
    ? {
        zoom: {
          wheel: { enabled: true },
          pinch: { enabled: true },
          mode: "xy"
        },
        pan: {
          enabled: true,
          mode: "xy"
        }
      }
    : {};

  const datasets = [
    {
      label: "Race / flat",
      data: raceT,
      pointRadius: 2,
      backgroundColor: "rgba(54,162,235,0.4)"
    },
    {
      label: "Transition",
      data: transT,
      pointRadius: 2,
      backgroundColor: "rgba(255,206,86,0.4)"
    },
    {
      label: "Climb / relaxed",
      data: climbT,
      pointRadius: 2,
      backgroundColor: "rgba(255,99,132,0.4)"
    }
  ];

  // Ghibli time series — green diamonds
  if (analysis.hasGhibli && analysis.gibliPoints.length) {
    const gibliTimed = analysis.gibliPoints.filter(p => p.t != null).sort((a, b) => a.t - b.t);
    if (gibliTimed.length) {
      datasets.push({
        label: "Ghibli sensor",
        data: gibliTimed.map(p => ({
          x: (p.t.getTime() - t0) / 60000, y: p.cda
        })),
        pointRadius: 3,
        pointStyle: "rectRot",
        backgroundColor: "rgba(46,125,50,0.5)",
        borderColor: "rgba(46,125,50,0.8)"
      });
    }
  }

  fitTimeChart = new Chart(ctx, {
    type: "scatter",
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          type: "linear",
          title: { display: true, text: "Time (minutes)" },
        },
        y: {
          title: { display: true, text: "CdA" },
          suggestedMin: 0.15,
          suggestedMax: 0.5
        }
      },
      plugins: {
        legend: { position: "top" },
        title: {
          display: true,
          text: "CdA over time",
          font: { size: 14 }
        },
        tooltip: {
          callbacks: {
            label: (tipCtx) => {
              const raw = tipCtx.raw;
              return ` ${raw.x.toFixed(1)} min, CdA ${raw.y.toFixed(3)}`;
            }
          }
        },
        ...zoomOpts
      }
    }
  });
}

// ---------- CDA HISTOGRAM ----------
function renderFitHistogram(analysis) {
  const canvas = document.getElementById("fitHistogram");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");

  if (fitHistogramChart) fitHistogramChart.destroy();

  const points = analysis.points;
  if (!points.length) return;

  // Separate CdA values by category
  const raceCdas  = points.filter(p => p.cat === "race").map(p => p.cda);
  const transCdas = points.filter(p => p.cat === "transition").map(p => p.cda);
  const climbCdas = points.filter(p => p.cat === "climb").map(p => p.cda);
  const allCdas   = points.map(p => p.cda);
  // Ghibli CdA values
  const gibliCdas = (analysis.gibliPoints || []).map(p => p.cda);

  // Include Ghibli in range computation so bins align
  const combinedCdas = allCdas.concat(gibliCdas);
  if (!combinedCdas.length) return;

  // Compute bin edges (fixed 0.005 bin width within a sensible range)
  const binWidth = 0.005;
  const minCda   = Math.floor(Math.min(...combinedCdas) / binWidth) * binWidth;
  const maxCda   = Math.ceil(Math.max(...combinedCdas) / binWidth) * binWidth;
  const binEdges = [];
  for (let v = minCda; v < maxCda + binWidth * 0.5; v += binWidth) {
    binEdges.push(Math.round(v * 1000) / 1000);  // avoid float imprecision
  }

  function binCounts(values) {
    const counts = new Array(binEdges.length - 1).fill(0);
    for (const v of values) {
      const idx = Math.floor((v - minCda) / binWidth);
      if (idx >= 0 && idx < counts.length) counts[idx]++;
    }
    return counts;
  }

  const raceHist  = binCounts(raceCdas);
  const transHist = binCounts(transCdas);
  const climbHist = binCounts(climbCdas);
  const gibliHist = binCounts(gibliCdas);

  // Build labels: bin centre values
  const labels = [];
  for (let i = 0; i < binEdges.length - 1; i++) {
    labels.push(((binEdges[i] + binEdges[i + 1]) / 2).toFixed(3));
  }

  // Median line position
  const medianCdA = analysis.raceHigh24.median ?? analysis.raceSummary.median;

  // Build datasets — Ghibli only if data exists
  const datasets = [
    {
      label: "Race / flat",
      data: raceHist,
      backgroundColor: "rgba(54,162,235,0.6)",
      borderColor: "rgba(54,162,235,0.9)",
      borderWidth: 1,
      stack: "calculated"
    },
    {
      label: "Transition (1\u20132%)",
      data: transHist,
      backgroundColor: "rgba(255,206,86,0.6)",
      borderColor: "rgba(255,206,86,0.9)",
      borderWidth: 1,
      stack: "calculated"
    },
    {
      label: "Climb / relaxed",
      data: climbHist,
      backgroundColor: "rgba(255,99,132,0.6)",
      borderColor: "rgba(255,99,132,0.9)",
      borderWidth: 1,
      stack: "calculated"
    }
  ];
  if (gibliCdas.length) {
    datasets.push({
      label: "Ghibli measured",
      data: gibliHist,
      backgroundColor: "rgba(34,197,94,0.45)",
      borderColor: "rgba(34,197,94,0.9)",
      borderWidth: 1,
      stack: "ghibli"
    });
  }

  fitHistogramChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          title: { display: true, text: "CdA" },
          ticks: {
            maxTicksLimit: 20,
            callback: function(value, index) {
              // Show every other label to avoid crowding
              return (index % 2 === 0) ? labels[index] : "";
            }
          },
          stacked: true
        },
        y: {
          title: { display: true, text: "Count" },
          beginAtZero: true,
          stacked: true
        }
      },
      plugins: {
        legend: { position: "top" },
        title: {
          display: true,
          text: "CdA distribution (histogram)",
          font: { size: 14 }
        },
        tooltip: {
          callbacks: {
            title: (items) => {
              if (!items.length) return "";
              const idx = items[0].dataIndex;
              return `CdA ${binEdges[idx].toFixed(3)} – ${binEdges[idx + 1].toFixed(3)}`;
            }
          }
        },
        // Vertical median line via annotation plugin (fallback: skip if not available)
        ...(typeof Chart !== "undefined" && Chart.registry &&
            Chart.registry.plugins.get("annotation") ? {
          annotation: {
            annotations: {
              medianLine: {
                type: "line",
                xMin: medianCdA,
                xMax: medianCdA,
                borderColor: "rgba(0,0,0,0.7)",
                borderWidth: 2,
                borderDash: [6, 3],
                label: {
                  display: true,
                  content: `Median ${medianCdA != null ? medianCdA.toFixed(3) : ""}`,
                  position: "start"
                }
              }
            }
          }
        } : {})
      }
    }
  });
}

// ---------- PER-LAP CDA BAR CHART ----------
function renderLapBarChart(laps, env, cfg) {
  const canvas = document.getElementById("fitLapBar");
  const wrap   = document.getElementById("lapBarChartWrap");
  if (!canvas || !canvas.getContext || !wrap) return;

  if (fitLapBarChart) fitLapBarChart.destroy();

  // Only show for multi-lap files
  if (!laps || laps.length < 2) { wrap.style.display = "none"; return; }

  // Compute per-lap median CdA (calculated + Ghibli)
  const lapLabels   = [];
  const lapCdas     = [];
  const lapSolved   = [];
  const lapGhibli   = [];
  const lapColors   = [];
  const lapSColors  = [];
  const lapGColors  = [];
  let hasAnyGhibli  = false;
  let hasAnySolved  = false;

  // Check which laps are selected
  const checkboxes = document.querySelectorAll(".lap-use");
  const checkedSet = new Set();
  checkboxes.forEach(cb => {
    if (cb.checked) checkedSet.add(Number(cb.getAttribute("data-lap-index")));
  });

  laps.forEach(lap => {
    if (!lap.records || !lap.records.length) return;
    const info = computeLapCdAInfo(lap.records, env, cfg);
    const med = info ? info.median : null;
    if (med == null && (!info || info.solved == null)) return;
    if (info.solved != null) hasAnySolved = true;
    const gMed = computeLapGhibliMedianCdA(lap.records, cfg);
    if (gMed != null) hasAnyGhibli = true;

    const isSelected = checkedSet.has(lap.index);
    lapLabels.push("Lap " + lap.displayIndex);
    lapCdas.push(med);
    lapSolved.push(info.solved);
    lapGhibli.push(gMed);
    lapColors.push(isSelected ? "rgba(54,162,235,0.7)" : "rgba(180,180,180,0.5)");
    lapGColors.push(isSelected ? "rgba(34,197,94,0.7)" : "rgba(180,200,180,0.5)");
    lapSColors.push(isSelected ? "rgba(29,78,216,0.75)" : "rgba(160,170,200,0.5)");
  });

  if (!lapCdas.length) { wrap.style.display = "none"; return; }

  wrap.style.display = "block";
  const ctx = canvas.getContext("2d");

  // Y-axis range — include Ghibli values
  const allVals = lapCdas.filter(v => v != null).concat(lapGhibli.filter(v => v != null), lapSolved.filter(v => v != null));

  const datasets = [{
    label: "Calculated CdA (median, every lap)",
    data: lapCdas,
    backgroundColor: lapColors,
    borderColor: lapColors.map(c => c.replace("0.7", "1").replace("0.5", "0.7")),
    borderWidth: 1
  }];

  if (hasAnySolved) {
    // Only laps that ride both ways have one; the others leave a gap.
    datasets.push({
      label: "Wind-solved (laps ridden both ways)",
      data: lapSolved,
      backgroundColor: lapSColors,
      borderColor: lapSColors.map(c => c.replace("0.75", "1").replace("0.5", "0.7")),
      borderWidth: 1
    });
  }

  if (hasAnyGhibli) {
    datasets.push({
      label: "Ghibli CdA",
      data: lapGhibli,
      backgroundColor: lapGColors,
      borderColor: lapGColors.map(c => c.replace("0.7", "1").replace("0.5", "0.7")),
      borderWidth: 1
    });
  }

  fitLapBarChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: lapLabels,
      datasets: datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          title: { display: true, text: "CdA" },
          min: Math.floor((Math.min(...allVals) - 0.01) * 1000) / 1000,
          max: Math.ceil((Math.max(...allVals) + 0.01) * 1000) / 1000
        }
      },
      plugins: {
        legend: { display: hasAnyGhibli || hasAnySolved, position: "top" },
        title: {
          display: true,
          text: hasAnyGhibli
            ? "CdA comparison by lap — Calculated vs Ghibli (grey = not selected)"
            : "CdA comparison by lap (grey = not selected)",
          font: { size: 14 }
        },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.dataset.label}: ${ctx.raw != null ? ctx.raw.toFixed(4) : '—'}`
          }
        }
      }
    }
  });
}

// ---------- CSV EXPORT ----------

/** Escape a CSV field: wrap in quotes if it contains commas, quotes, or newlines */
function csvField(val) {
  if (val == null) return "";
  const s = String(val);
  if (s.indexOf(",") !== -1 || s.indexOf('"') !== -1 || s.indexOf("\n") !== -1) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}
function csvRow(fields) { return fields.map(csvField).join(","); }

function exportStatsCSV() {
  if (!lastAnalysis || !lastAnalysis.countAll) {
    alert("No analysis results to export. Run the analysis first.");
    return;
  }
  const a = lastAnalysis;
  const inp = readCommonInputs();
  const cfg = readFilterConfig();

  function fmt(v) { return (v == null || !isFinite(v)) ? "" : v.toFixed(4); }

  const lines = [];

  // --- Section 1: Metadata ---
  const fitInput = document.getElementById("fitFileInput");
  const fileName = (fitInput && fitInput.files && fitInput.files[0]) ? fitInput.files[0].name : "unknown";
  const modeEl = document.getElementById("analysisMode");
  const mode = modeEl ? modeEl.value : "";
  const smoothEl = document.getElementById("smoothWindow");
  const smoothSec = smoothEl ? smoothEl.value : "0";

  lines.push(csvRow(["CdA Analysis Report"]));
  lines.push(csvRow(["File", fileName]));
  lines.push(csvRow(["Date", new Date().toISOString().slice(0, 19)]));
  lines.push(csvRow(["Analysis mode", mode === "laps" ? "Lap-based" : "Race / whole file"]));
  lines.push(csvRow(["Smoothing (s)", smoothSec]));
  lines.push("");

  // --- Section 2: Environment parameters ---
  lines.push(csvRow(["ENVIRONMENT PARAMETERS"]));
  lines.push(csvRow(["Parameter", "Value", "Unit"]));
  lines.push(csvRow(["Altitude", inp.altitude, "m"]));
  lines.push(csvRow(["Temperature", inp.tempC, "\u00b0C"]));
  lines.push(csvRow(["Relative Humidity", inp.rhPct != null ? inp.rhPct : "not set", "%"]));
  lines.push(csvRow(["Pressure (computed)", (inp.pressurePa / 100).toFixed(1), "hPa"]));
  lines.push(csvRow(["Air density (rho)", inp.rho.toFixed(4), "kg/m\u00b3"]));
  lines.push(csvRow(["Rider weight", inp.riderWeight.toFixed(1), "kg"]));
  lines.push(csvRow(["Clothes & gear", inp.clothesGear.toFixed(1), "kg"]));
  lines.push(csvRow(["Bike weight", inp.bikeWeight.toFixed(1), "kg"]));
  lines.push(csvRow(["Total mass", inp.totalMass.toFixed(1), "kg"]));
  lines.push(csvRow(["Crr", inp.crr, ""]));
  lines.push(csvRow(["Drivetrain eff.", (inp.drivetrainEff * 100).toFixed(1), "%"]));
  lines.push(csvRow(["Wind", inp.wind, "km/h"]));
  lines.push(csvRow(["PM location", inp.pmLocation, ""]));
  lines.push("");

  // --- Section 3: Filter settings ---
  lines.push(csvRow(["FILTER SETTINGS"]));
  lines.push(csvRow(["Min speed", cfg.minSpeedKmh, "km/h"]));
  lines.push(csvRow(["Max speed", cfg.maxSpeedKmh, "km/h"]));
  lines.push(csvRow(["Min power", cfg.minPowerW, "W"]));
  lines.push(csvRow(["Max power", cfg.maxPowerW, "W"]));
  lines.push(csvRow(["Max |grade|", (cfg.maxAbsGrade * 100).toFixed(1), "%"]));
  lines.push(csvRow(["Min CdA", cfg.minCdA, ""]));
  lines.push(csvRow(["Max CdA", cfg.maxCdA, ""]));
  lines.push("");

  // --- Section 4: Summary statistics ---
  lines.push(csvRow(["SUMMARY STATISTICS"]));
  lines.push(csvRow(["Category", "Samples", "Median CdA", "P25", "P75", "Note"]));
  const wsCsv = (a.windSolve && !a.windSolve.failed) ? a.windSolve : null;
  const statRows = [
    ...(wsCsv ? [["Wind-solved (energy, both directions)", wsCsv.nA + wsCsv.nB, fmt(wsCsv.cda), "", "",
                  `not a median; wind ${wsCsv.windMs.toFixed(2)} m/s along the road, tailwind riding ${wsCsv.tailwindBearing.toFixed(0)} deg` +
                  (wsCsv.drift && wsCsv.drift.applied
                    ? `; altimeter drift removed ${wsCsv.drift.falseClimbM.toFixed(1)} m` : "")]] : []),
    ["All usable",             a.allSummary.n,    fmt(a.allSummary.median),    fmt(a.allSummary.p25),    fmt(a.allSummary.p75),    "all grades"],
    ["Race / flat",           a.raceSummary.n,   fmt(a.raceSummary.median),   fmt(a.raceSummary.p25),   fmt(a.raceSummary.p75),   "|grade| <= 1%"],
    ["Race / flat >= 24 km/h", a.raceHigh24.n,    fmt(a.raceHigh24.median),    fmt(a.raceHigh24.p25),    fmt(a.raceHigh24.p75),    "subset of race"],
    ["Race / flat >= 30 km/h", a.raceHigh30.n,    fmt(a.raceHigh30.median),    fmt(a.raceHigh30.p25),    fmt(a.raceHigh30.p75),    "subset of race"],
    ["Race / flat >= 35 km/h", a.raceHigh35.n,    fmt(a.raceHigh35.median),    fmt(a.raceHigh35.p25),    fmt(a.raceHigh35.p75),    "subset of race"],
    ["Race / flat >= 40 km/h", a.raceHigh40.n,    fmt(a.raceHigh40.median),    fmt(a.raceHigh40.p25),    fmt(a.raceHigh40.p75),    "subset of race"],
    ["Race / flat >= 45 km/h", a.raceHigh45.n,    fmt(a.raceHigh45.median),    fmt(a.raceHigh45.p25),    fmt(a.raceHigh45.p75),    "subset of race"],
    ["Transition",            a.transSummary.n,  fmt(a.transSummary.median),  fmt(a.transSummary.p25),  fmt(a.transSummary.p75),  "1% < |grade| <= 2%"],
    ["Climb / relaxed",       a.climbSummary.n,  fmt(a.climbSummary.median),  fmt(a.climbSummary.p25),  fmt(a.climbSummary.p75),  "uphill, grade > 2%"],
    ["Climb >= 24 km/h",      a.climbHigh.n,     fmt(a.climbHigh.median),     fmt(a.climbHigh.p25),     fmt(a.climbHigh.p75),     "subset of climb"]
  ];
  // Add Ghibli row if present
  if (a.gibliAllSummary && a.gibliAllSummary.n > 0) {
    statRows.push(["Ghibli — All usable",       a.gibliAllSummary.n,  fmt(a.gibliAllSummary.median),  fmt(a.gibliAllSummary.p25),  fmt(a.gibliAllSummary.p75),  "aero sensor, code=1"]);
    statRows.push(["Ghibli — Race / flat",      a.gibliRaceSummary.n, fmt(a.gibliRaceSummary.median), fmt(a.gibliRaceSummary.p25), fmt(a.gibliRaceSummary.p75), "Ghibli, |grade| ≤ 1%"]);
    statRows.push(["Ghibli — Race ≥24 km/h",    a.gibliRaceHigh24.n,  fmt(a.gibliRaceHigh24.median),  fmt(a.gibliRaceHigh24.p25),  fmt(a.gibliRaceHigh24.p75),  "Ghibli, flat + fast"]);
    statRows.push(["Ghibli — Race ≥30 km/h",    a.gibliRaceHigh30.n,  fmt(a.gibliRaceHigh30.median),  fmt(a.gibliRaceHigh30.p25),  fmt(a.gibliRaceHigh30.p75),  "Ghibli, flat + faster"]);
  }
  statRows.forEach(r => lines.push(csvRow(r)));
  lines.push("");

  // --- Section 5: Per-lap summary ---
  if (currentFitData && currentFitData.laps.length > 1) {
    const env = getEnvParamsForSamples();
    lines.push(csvRow(["PER-LAP SUMMARY"]));
    lines.push(csvRow(["Lap #", "Used", "Dist (km)", "Time (min)", "Avg speed (km/h)", "Avg power (W)", "Calc CdA (median)", "Ghibli CdA", "Wind-solved CdA"]));
    currentFitData.laps.forEach((lap, i) => {
      const distKm = lap.totalDistance != null ? (lap.totalDistance / 1000).toFixed(2) : "";
      const timeMin = lap.totalTimerTime != null ? (lap.totalTimerTime / 60).toFixed(1) : "";
      let avgSpeedKmh = "";
      if (distKm && timeMin && +timeMin > 0.01) {
        avgSpeedKmh = (+distKm / (+timeMin / 60)).toFixed(1);
      } else if (lap.avgSpeed != null) {
        avgSpeedKmh = (lap.avgSpeed * 3.6).toFixed(1);
      }
      const avgPow = lap.avgPower != null ? lap.avgPower.toFixed(0) : "";
      let medCda = "";
      let medGhibli = "";
      let solvedCda = "";
      if (lap.records && lap.records.length) {
        const info = computeLapCdAInfo(lap.records, env, cfg);
        if (info && info.median != null) medCda = info.median.toFixed(4);
        if (info && info.solved != null) solvedCda = info.solved.toFixed(4);
        const mg = computeLapGhibliMedianCdA(lap.records, cfg);
        if (mg != null) medGhibli = mg.toFixed(4);
      }
      // Check if this lap was used
      const cbSel = document.querySelector(`.lap-use[data-lap-index="${lap.index}"]`);
      const used = cbSel ? (cbSel.checked ? "Yes" : "No")
                         : (lap.usable === false ? "No samples" : "Yes");
      lines.push(csvRow([lap.displayIndex, used, distKm, timeMin, avgSpeedKmh, avgPow, medCda, medGhibli, solvedCda]));
    });
    lines.push("");
  }

  // --- Section 6: Raw sample data ---
  if (a.points && a.points.length) {
    lines.push(csvRow(["RAW SAMPLE DATA"]));
    lines.push(csvRow(["Time (min from start)", "Speed (km/h)", "CdA", "Grade (%)", "Power (W)", "Category"]));
    const t0 = a.points[0].t ? a.points[0].t.getTime() : 0;
    a.points.forEach(p => {
      const tMin = p.t ? ((p.t.getTime() - t0) / 60000).toFixed(2) : "";
      lines.push(csvRow([
        tMin,
        p.v_kmh.toFixed(1),
        p.cda.toFixed(4),
        ((p.grade || 0) * 100).toFixed(2),
        p.power != null ? p.power.toFixed(0) : "",
        p.cat
      ]));
    });
  }

  // --- Section 7: Ghibli raw sample data ---
  if (a.gibliPoints && a.gibliPoints.length) {
    lines.push("");
    lines.push(csvRow(["GHIBLI SENSOR DATA"]));
    lines.push(csvRow(["Time (min from start)", "Speed (km/h)", "Ghibli CdA", "Yaw (deg)", "Rel. Windspeed (m/s)", "Power (W)"]));
    const t0g = a.gibliPoints[0].t ? a.gibliPoints[0].t.getTime() : 0;
    a.gibliPoints.forEach(p => {
      const tMin = p.t ? ((p.t.getTime() - t0g) / 60000).toFixed(2) : "";
      lines.push(csvRow([
        tMin,
        p.v_kmh != null ? p.v_kmh.toFixed(1) : "",
        p.cda.toFixed(4),
        p.yaw != null ? p.yaw.toFixed(1) : "",
        p.wind != null ? p.wind.toFixed(1) : "",
        p.power != null ? p.power.toFixed(0) : ""
      ]));
    });
  }

  const csv = lines.join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `cda-analysis-${fileName.replace(/\.[^.]+$/, "")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// Start-up. Kept at the end of the file: _cdaInit uses the file's `let`
// state, which does not exist until those lines have run.
// A page that loads this script after the document is ready (new.yousuli.co
// loads it with Next's afterInteractive) never gets DOMContentLoaded, so the
// FIT upload was never wired there. Run now in that case.
window.cdaInit = _cdaInit;
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", _cdaInit);
} else {
  _cdaInit();
}
