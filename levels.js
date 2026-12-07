(() => {
  "use strict";

  const ground = 207;
  const start = 96;
  const checkpoint = 2496;
  const finish = 4896;

  const snow = (x, width = 25) => ({ kind: "snow", x, y: ground - 17, width, height: 17 });
  const sled = (x) => ({ kind: "sled", x, y: ground - 22, width: 31, height: 22 });
  const branch = (x, width = 31) => ({ kind: "branch", x, y: 138, width, height: 46 });
  const awning = (x) => ({ kind: "awning", x, y: 142, width: 37, height: 42 });
  const match = (x) => ({ x, y: ground - 17 });

  window.RoratyTracks = {
    ground, start, checkpoint, finish,
    levels: [
      {
        title: "Zaśnieżona uliczka",
        obstacles: [
          snow(348), branch(584), snow(1012, 29), sled(1307), branch(1802),
          snow(2150), sled(2754), branch(3010), snow(3506), branch(3750, 34),
          sled(4308), snow(4580, 28)
        ],
        matches: [455, 905, 1450, 1950, 2380, 2860, 3390, 3900, 4415].map(match)
      },
      {
        title: "Most nad rzeczką",
        obstacles: [
          branch(338), sled(589), snow(1044), branch(1300), snow(1784, 29),
          sled(2135), branch(2734), snow(3002), sled(3440), branch(3785),
          snow(4320, 30), branch(4610, 34)
        ],
        matches: [470, 920, 1435, 1935, 2405, 2850, 3335, 3915, 4455].map(match)
      },
      {
        title: "Rynek przy kościele",
        obstacles: [
          sled(343), awning(612), snow(1052, 28), awning(1315), sled(1794),
          snow(2123), awning(2728), sled(3021), snow(3488), awning(3801),
          sled(4299), snow(4550, 27)
        ],
        matches: [470, 916, 1450, 1950, 2400, 2860, 3355, 3940, 4420].map(match)
      }
    ]
  };
})();
