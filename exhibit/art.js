const tau = Math.PI * 2,
  { sin, cos, pow, abs, sqrt } = Math;
const works = [
  [
    "Aureum",
    "For better, for worse.",
    "#efc38b",
    "Gold filaments fold into one continuous band. Each small bend remembers a month of Bitcoin’s history.",
  ],
  [
    "Orbit",
    "Through every season.",
    "#a7d0ee",
    "A cloud of particles traces intersecting paths. A different pace for every orbit, a shared centre of gravity.",
  ],
  [
    "Bloom",
    "Little by little, we grow.",
    "#f3ada1",
    "A spiral of seeds opens into petals. The golden angle places each seed in the space left by the last.",
  ],
  [
    "Eclipse",
    "Even in the dark.",
    "#ff995d",
    "A thin corona surrounds a dark disc. Long after the light recedes, a small part remains.",
  ],
  [
    "Eternity",
    "Two paths, one promise.",
    "#e0cafa",
    "Two Möbius bands weave over and under each other. Follow either edge and you will travel both sides.",
  ],
];
const genesis = {
  height: 0,
  hash: "000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f",
  date: "2009-01-03",
};
const halving = {
  height: 840000,
  hash: "0000000000000000000320283a032748cef8227873ff4872689bf23f1cda83a5",
  date: "2024-04-20",
};
function hash(str) {
  return (
    Array.from(str).reduce(
      (n, x) => Math.imul(n ^ x.codePointAt(0), 16777619),
      2166136261,
    ) >>> 0
  );
}
function random(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const returns = prices.map((v, i) =>
  Math.tanh(Math.log(v / (prices[i - 1] || v)) * 3),
);
function bend(t) {
  let j = t * returns.length,
    k = Math.floor(j),
    f = (1 - cos((j - k) * Math.PI)) / 2;
  return returns[k % 120] * (1 - f) + returns[(k + 1) % 120] * f;
}
function geometry(id, seed, era, halo = 0) {
  const rng = random(seed),
    phase = ((seed % 999) / 999) * tau,
    tilt = 0.14 * sin(phase),
    layers = 4 + Math.min(6, era),
    paths = [],
    dots = [];
  const n = 680;
  function line(points, width, alpha, hue = 0, solid = false) {
    paths.push({ points, width, alpha, hue, solid });
  }
  const polar = (a, r, z = 0, h = 1) => [cos(a) * r, sin(a) * r, z, h];
  const field = Array.from({ length: n + 1 }, (_, i) => {
    let a = (i / n) * tau;
    return [a, bend(i / n), a + phase];
  });
  if (id === 0) {
    // Three bundles of precious-metal wire braided around a common axis.
    for (let k = 0; k < 3; k++)
      for (let j = 0; j <= 42; j++) {
        let u = j / 42 - 0.5,
          b = (tau * k) / 3;
        line(
          field.map(([a, m, t]) => {
            const angle = 3 * t + b + 0.55 * sin(2 * a + phase) + 1.22 * u,
              fold = sin(angle),
              r =
                318 +
                52 * fold +
                44 * u +
                9 * cos(5 * t + u) +
                m * 3.7 +
                5 * sin(8 * t + 2 * u);
            const l =
              0.19 +
              0.81 *
                pow(0.5 + 0.5 * cos(3 * a + b + u * 3 + 0.54 * sin(7 * t)), 3) +
              0.75 * pow(0.5 + 0.5 * sin(9 * t + u * 4 + b), 14);
            return polar(a, r, 53 * cos(angle) + 18 * sin(2 * a), l);
          }),
          j % 7 === 0 ? 1.95 : 1.07,
          j % 7 === 0 ? 0.88 : 0.59,
          k * 0.13,
        );
      }
    for (let j = 0; j < layers; j++)
      line(
        field.map(([a, m, t]) =>
          polar(
            a,
            317 + 96 * sin(2 * t + j * 0.37) + m * 3,
            48 * cos(t * 2 + j * 0.37),
          ),
        ),
        0.86,
        0.41,
      );
  } else if (id === 1) {
    for (let j = 0; j < 21; j++) {
      let o = j * 2.4 + phase,
        r = 250 + 154 * rng(),
        h = 0.13 + 0.53 * rng();
      function xyz(a) {
        let x = r * cos(a),
          y = r * sin(a) * h;
        return [
          x * cos(o) - y * sin(o),
          y * cos(o) + x * sin(o),
          r * sin(a) * sqrt(1 - h * h),
          0.7 + 0.3 * cos(a),
        ];
      }
      line(
        field.map(([a]) => xyz(a)),
        0.92,
        0.32,
      );
      for (let i = 0; i < 780; i++) {
        let a = rng() * tau,
          [x, y, z] = xyz(a),
          w = rng() ** 3 * 25 + 1;
        dots.push([
          x + w * (rng() - 0.5),
          y + w * (rng() - 0.5),
          z,
          0.75 + 2.55 * rng() ** 4,
          0.29 + rng() * 0.7,
          j % 2,
          j + 1,
        ]);
      }
    }
  } else if (id === 2) {
    for (let k = 0; k < 13; k++)
      for (let j = 0; j < 12; j++) {
        let u = j / 12,
          b = k * 2.399963 + phase;
        line(
          Array.from({ length: 240 }, (_, i) => {
            let t = i / 239,
              a = b + 0.46 * sin(t * tau) * (0.45 + 0.55 * u) + 0.38 * t,
              r =
                35 + (210 + k * 14) * sin(t * Math.PI) ** 0.84 * (1 - 0.26 * u);
            return polar(
              a,
              r,
              110 * sin(2 * b + t * 3) + 30 * u,
              0.35 + 0.65 * sin(t * Math.PI),
            );
          }),
          1.45,
          0.63,
          (k % 3) * 0.33,
        );
      }
    for (let i = 0; i < 1440; i++)
      dots.push([
        ...polar(i * 2.399963 + phase, 3.5 * sqrt(i), 30 * cos(i)).slice(0, 3),
        2.5,
        0.8,
        i % 2,
        0,
      ]);
  } else if (id === 3) {
    for (let i = 0; i < 23000; i++) {
      let a = rng() * tau,
        l = 0.16 + 0.84 * pow(0.5 + 0.5 * cos(a - phase), 7),
        r = 301 + Math.min(148, -Math.log(1 - rng()) * (6 + 30 * l));
      dots.push([
        ...polar(a, r, 0).slice(0, 3),
        0.45 + 1.7 * rng(),
        l * rng(),
        0.2,
        0,
      ]);
    }
    for (let j = 0; j < 50; j++)
      line(
        field.map(([a, m, t]) =>
          polar(
            a,
            300 +
              j * 0.23 +
              j * 0.42 * (1 + sin(5 * t + j * 0.13) + 0.3 * m) +
              j * 0.19 * sin(19 * a + j * 0.2),
            0,
            0.1 + pow(0.5 + 0.5 * cos(t), 5),
          ),
        ),
        1.1,
        0.23,
      );
    line(
      field.map(([a]) => polar(a, 300)),
      2,
      1,
      0.9,
    );
  } else {
    for (let k of [-1, 1])
      for (let j = 0; j <= 50; j++) {
        let u = (j / 50 - 0.5) * 103;
        line(
          field.map(([a, m, t]) => {
            let w = a * 0.5 + phase + k * 0.82,
              r = 222 + u * cos(w) + 2 * m,
              x = k * 139 + r * cos(a),
              y = r * sin(a),
              z = u * sin(w) + k * 99 * sin(a);
            return [
              x * 0.967 - y * 0.25,
              x * 0.25 + y * 0.967,
              z,
              0.42 + 0.58 * cos(a + u * 0.009) ** 2,
            ];
          }),
          2.4,
          0.94,
          k === 1 ? 1 : 0,
          true,
        );
      }
  }
  for (let j = 0; j < halo; j++)
    line(
      field.map(([a, m]) => polar(a, 465 + 9 * j + 1.8 * m)),
      1.25,
      0.5,
      0.55,
    );
  // Monthly markers and the 21 divisions of the outer dial.
  for (let i = 0; i < 120; i++)
    dots.push([
      ...polar((i * tau) / 120, 438 + returns[i] * 5, 0).slice(0, 3),
      i % 12 === 0 ? 3.4 : 1.32,
      0.68,
      0.6,
      0,
    ]);
  for (let i = 0; i < 21; i++) {
    let a = (i * tau) / 21;
    line([polar(a, 450), polar(a, 455)], 1.25, 0.5);
  }
  for (let i = 0; i < layers * 105; i++) {
    let a = rng() * tau,
      r = 360 + rng() * 100;
    dots.push([
      ...polar(a, r, 5).slice(0, 3),
      0.5 + rng(),
      rng() * 0.5,
      0.4,
      0,
    ]);
  }
  return { paths, dots, id, tilt };
}
function colour(id, hue) {
  let hex = works[id][2];
  return [1, 3, 5].map((j, i) => {
    let v = parseInt(hex.slice(j, j + 2), 16);
    return Math.round(v + (id === 4 ? [249, 178, 102][i] - v : 255 - v) * hue);
  });
}
function flat(ctx, size, g) {
  ctx.save();
  ctx.scale(size / 1000, size / 1000);
  ctx.translate(500, 500);
  ctx.globalCompositeOperation = "lighter";
  ctx.lineJoin = "round";
  let pieces = [];
  for (const l of g.paths) {
    let a = l.points;
    for (let i = 0; i < a.length - 1; i += 8) {
      let b = a.slice(i, i + 9),
        z = b[0][2];
      pieces.push({ b, z, l });
    }
  }
  if (g.id === 4) pieces.sort((a, b) => a.z - b.z);
  for (let { b, z, l } of pieces) {
    ctx.beginPath();
    for (let [x, y] of b) ctx.lineTo(x, y);
    ctx.globalCompositeOperation = l.solid ? "source-over" : "lighter";
    const lum = Math.min(1, l.alpha * b[0][3] * (1 + z * 0.001));
    const rgb = colour(g.id, l.hue);
    ctx.strokeStyle =
      "rgb(" + (l.solid ? rgb.map((x) => Math.round(x * lum)) : rgb) + ")";
    ctx.globalAlpha = l.solid ? 1 : lum;
    ctx.lineWidth = l.width;
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "lighter";
  for (let [x, y, z, r, a, h] of g.dots) {
    ctx.fillStyle = "rgb(" + colour(g.id, h) + ")";
    ctx.globalAlpha = Math.min(1, a * (1 + z * 0.001));
    ctx.beginPath();
    ctx.arc(x, y, r * 0.72, 0, tau);
    ctx.fill();
  }
  ctx.restore();
}
