/**
 * levels.js — All 5 levels: tilemaps, visual themes, clues, hazards, and tutorials.
 */
(function (FC) {
  const LEVELS = [
    {
      id: 1,
      name: 'The First Discovery',
      subtitle: 'Ancient Grassland',
      difficulty: 'Easy',
      theme: 'grassland',
      answer: 'E3',
      description: 'Follow the mossy stone paths, uncover three ancient clues, and test the Coordinate Terminal.',
      grid: [
        '########################',
        '#..#....========....#..#',
        '#.P=====........1...#..#',
        '#..#...~..####..=...#..#',
        '#..#..~~..#..#..=......#',
        '#.....~~..#..#..=====..#',
        '#..####...####......=..#',
        '#..#..2...======....=..#',
        '#..#......=....=....#..#',
        '#..#..~~..=....=====C..#',
        '#.....~~..=.........=..#',
        '#..#..~~..=====3....=..#',
        '#..#...........=====T..#',
        '#..#....~~~~...........#',
        '########################',
      ],
      clues: [
        {
          id: 1,
          marker: '1',
          title: 'Mossy Inscription',
          description: 'An ancient carved stone rests beside the northern meadow.',
          hint: 'The destination is located in column D or E.',
        },
        {
          id: 2,
          marker: '2',
          title: 'Weathered Sundial',
          description: 'Sunlight casts a sharp shadow across the third meridian line.',
          hint: 'The destination is on row 3.',
        },
        {
          id: 3,
          marker: '3',
          title: 'Surveyor’s Compass',
          description: 'A brass plate etched with a directional arrow pointing east.',
          hint: 'The destination is immediately east of the old marker at D3.',
        },
      ],
      patrols: [],
      timed: [],
      tutorialSteps: [
        { id: 'move', text: 'Use Arrow Keys or WASD to explore the ancient grassland.' },
        { id: 'clue', text: 'Approach a glowing clue relic and press E to collect it.' },
        { id: 'journal', text: 'Great! Press J (or click Journal) anytime to review your clues.' },
        { id: 'collect_rest', text: 'Find all remaining clues, then locate the glowing Coordinate Terminal.' },
        { id: 'terminal', text: 'All clues found! Stand by the Coordinate Terminal and press E to enter the final coordinates.' },
      ],
    },

    {
      id: 2,
      name: 'The Dangerous Coordinates',
      subtitle: 'Abandoned Forest',
      difficulty: 'Easy–Medium',
      theme: 'forest',
      answer: 'D5',
      description: 'Patrolling forest wisps guard the ruined woods. Time your movement and watch your health.',
      grid: [
        '########################',
        '#P..=.....#.....1......#',
        '#...=.....#..####..##..#',
        '#...====..#.........#..#',
        '#......#..#####.....#..#',
        '#.###..====...===C.....#',
        '#.#.......#......#..#..#',
        '#.#.2.....#..~~..#..3..#',
        '#.#.......#..~~..#.....#',
        '#...====..#..~~..====..#',
        '#......=............=..#',
        '#.###..===..####....=..#',
        '#.........#....#..==T..#',
        '#.........#............#',
        '########################',
      ],
      clues: [
        {
          id: 1,
          marker: '1',
          title: 'Hollow Oak Scroll',
          description: 'A sealed bark tube tucked beneath overgrown forest masonry.',
          hint: 'The destination is on row 5.',
        },
        {
          id: 2,
          marker: '2',
          title: 'Ranger’s Boundary Map',
          description: 'Faded ink marks a narrow corridor across the western woods.',
          hint: 'The destination lies between columns B and D (inclusive).',
        },
        {
          id: 3,
          marker: '3',
          title: 'Twin Stone Etching',
          description: 'Two notches carved eastward from an old survey pin.',
          hint: 'The destination is two cells east of B5.',
        },
      ],
      patrols: [
        {
          variant: 'wisp',
          waypoints: [
            { col: 11, row: 3 },
            { col: 19, row: 3 },
          ],
          speed: 95,
        },
        {
          variant: 'wisp',
          waypoints: [
            { col: 7, row: 6 },
            { col: 7, row: 9 },
          ],
          speed: 78,
        },
        {
          variant: 'wisp',
          waypoints: [
            { col: 9, row: 10 },
            { col: 19, row: 10 },
          ],
          speed: 105,
        },
      ],
      timed: [],
    },

    {
      id: 3,
      name: 'The Forgotten Map',
      subtitle: 'Ancient Underground Temple',
      difficulty: 'Medium',
      theme: 'temple',
      answer: 'C3',
      description: 'Four clues lie scattered across subterranean chambers. Read every constraint carefully.',
      grid: [
        '########################',
        '#P..=..#....1....#....2#',
        '#...=..#..#####..#..#..#',
        '#...====............#..#',
        '#......###.###..#####..#',
        '#..##........#.........#',
        '#..#...~~~~..#..~~~~...#',
        '#..#...~~~~..C..~~~~...#',
        '#......~~~~..#..~~~~...#',
        '#..#####.....#.....##..#',
        '#..3......#.....#......#',
        '#..####...#..#..#..##..#',
        '#.........#..#.........#',
        '#....4.......#.....T...#',
        '########################',
      ],
      clues: [
        {
          id: 1,
          marker: '1',
          title: 'Obsidian Pillar Glyph',
          description: 'Glowing cyan runes etched along the third vertical meridian.',
          hint: 'The destination is in column C.',
        },
        {
          id: 2,
          marker: '2',
          title: 'Sunken Relief Tablet',
          description: 'An old map fragment pointing toward the upper sanctuary rows.',
          hint: 'The destination is north of row 4.',
        },
        {
          id: 3,
          marker: '3',
          title: 'Temple Cartographer’s Seal',
          description: 'Marks a chamber immediately adjacent to sector B3.',
          hint: 'The destination is immediately east of B3.',
        },
        {
          id: 4,
          marker: '4',
          title: 'Warning Slate',
          description: 'An inscription ruling out a false temple chamber.',
          hint: 'The destination is not on row 2.',
        },
      ],
      patrols: [
        {
          variant: 'sentinel',
          waypoints: [
            { col: 8, row: 3 },
            { col: 19, row: 3 },
          ],
          speed: 112,
        },
        {
          variant: 'sentinel',
          waypoints: [
            { col: 14, row: 5 },
            { col: 22, row: 5 },
          ],
          speed: 98,
        },
        {
          variant: 'sentinel',
          waypoints: [
            { col: 4, row: 10 },
            { col: 9, row: 10 },
          ],
          speed: 88,
        },
        {
          variant: 'sentinel',
          waypoints: [
            { col: 14, row: 12 },
            { col: 22, row: 12 },
          ],
          speed: 108,
        },
      ],
      timed: [],
    },

    {
      id: 4,
      name: 'The Shifting Territory',
      subtitle: 'Desert Ruins',
      difficulty: 'Medium',
      theme: 'desert',
      answer: 'F4',
      description: 'Shifting sandstone gates and timed floor spikes guard the sun-scorched ruins.',
      grid: [
        '########################',
        '#P..=..#...1....#...2..#',
        '#...=..#........#......#',
        '#...======..#####..##..#',
        '#......#...............#',
        '#.####.#..~~~~..####...#',
        '#.#..3.#..~~~~..#..#...#',
        '#.#....====C=====..#...#',
        '#.#.......~~~~.....#...#',
        '#....####.~~~~.#####...#',
        '#.====..........#......#',
        '#.#....#####....#...4..#',
        '#.#.............#......#',
        '#......#.....=======T..#',
        '########################',
      ],
      clues: [
        {
          id: 1,
          marker: '1',
          title: 'Sun-Bleached Obelisk',
          description: 'A tall sandstone marker aligned with the sixth eastern column.',
          hint: 'The destination is in column F.',
        },
        {
          id: 2,
          marker: '2',
          title: 'Dune Watcher’s Riddle',
          description: 'Ancient numerals engraved in balanced pairs along the sand.',
          hint: 'The destination is on an even-numbered row.',
        },
        {
          id: 3,
          marker: '3',
          title: 'Oasis Sextant',
          description: 'The desert wind points southward from landmark F2.',
          hint: 'The destination is south of F2.',
        },
        {
          id: 4,
          marker: '4',
          title: 'Broken Hourglass',
          description: 'Half-buried glass warning travelers away from the southern edge.',
          hint: 'The destination is not on row 6.',
        },
      ],
      patrols: [
        {
          variant: 'scarab',
          waypoints: [
            { col: 8, row: 2 },
            { col: 15, row: 2 },
          ],
          speed: 105,
        },
        {
          variant: 'scarab',
          waypoints: [
            { col: 3, row: 12 },
            { col: 14, row: 12 },
          ],
          speed: 118,
        },
        {
          variant: 'scarab',
          waypoints: [
            { col: 21, row: 5 },
            { col: 21, row: 9 },
          ],
          speed: 96,
        },
      ],
      timed: [
        { kind: 'timed_gate', col: 16, row: 4, period: 4.2, activeDuration: 1.5, warningDuration: 0.75, phaseOffset: 0.0 },
        { kind: 'timed_gate', col: 14, row: 9, period: 4.2, activeDuration: 1.5, warningDuration: 0.75, phaseOffset: 2.1 },
        { kind: 'timed_spike', col: 9, row: 3, period: 3.4, activeDuration: 1.1, warningDuration: 0.7, phaseOffset: 0.0 },
        { kind: 'timed_spike', col: 10, row: 3, period: 3.4, activeDuration: 1.1, warningDuration: 0.7, phaseOffset: 1.7 },
        { kind: 'timed_spike', col: 14, row: 13, period: 3.2, activeDuration: 1.1, warningDuration: 0.65, phaseOffset: 0.4 },
        { kind: 'timed_spike', col: 15, row: 13, period: 3.2, activeDuration: 1.1, warningDuration: 0.65, phaseOffset: 2.0 },
      ],
    },

    {
      id: 5,
      name: 'The Final Destination',
      subtitle: 'Mysterious Ancient Fortress',
      difficulty: 'Medium–Hard',
      theme: 'fortress',
      answer: 'G4',
      description: 'Uncover all five fortress secrets, brave the arcane defenses, and unlock the Final Coordinates.',
      grid: [
        '########################',
        '#P..=....#..1...#....2.#',
        '#...=....#......#......#',
        '#...=====...##.....##..#',
        '#........#..##..#......#',
        '#.#####..#......#..###.#',
        '#.#...#..====C===..#...#',
        '#.#.3.#.....~~~....#.4.#',
        '#.#...#.....~~~....#...#',
        '#.....###...~~~..###...#',
        '#.===.......#..........#',
        '#.#...####..#..####..#.#',
        '#.#......#.....#.....#.#',
        '#.5......=======...T...#',
        '########################',
      ],
      clues: [
        {
          id: 1,
          marker: '1',
          title: 'Bastion Meridian Seal',
          description: 'A gilded iron crest pointing straight down the seventh column.',
          hint: 'The destination is in column G.',
        },
        {
          id: 2,
          marker: '2',
          title: 'Archmage’s Parity Ledger',
          description: 'Only balanced, even-numbered vaults hold the true sigil.',
          hint: 'The destination is on an even-numbered row.',
        },
        {
          id: 3,
          marker: '3',
          title: 'Watchtower Sightline',
          description: 'Cast your gaze southward past outpost G3.',
          hint: 'The destination is south of G3.',
        },
        {
          id: 4,
          marker: '4',
          title: 'Shattered Crest',
          description: 'The fifth tier collapsed long ago; nothing remains there.',
          hint: 'The destination is not on row 5.',
        },
        {
          id: 5,
          marker: '5',
          title: 'Grand Keymaster’s Oath',
          description: 'Measure two paces due north from the fortress foundation at G6.',
          hint: 'The destination is two cells north of G6.',
        },
      ],
      patrols: [
        {
          variant: 'knight',
          waypoints: [
            { col: 10, row: 2 },
            { col: 15, row: 2 },
          ],
          speed: 108,
        },
        {
          variant: 'knight',
          waypoints: [
            { col: 17, row: 2 },
            { col: 21, row: 2 },
          ],
          speed: 98,
        },
        {
          variant: 'knight',
          waypoints: [
            { col: 2, row: 9 },
            { col: 5, row: 9 },
          ],
          speed: 90,
        },
        {
          variant: 'knight',
          waypoints: [
            { col: 14, row: 10 },
            { col: 21, row: 10 },
          ],
          speed: 122,
        },
      ],
      timed: [
        { kind: 'timed_gate', col: 16, row: 3, period: 4.0, activeDuration: 1.4, warningDuration: 0.75, phaseOffset: 0.2 },
        { kind: 'timed_gate', col: 1, row: 5, period: 4.0, activeDuration: 1.4, warningDuration: 0.75, phaseOffset: 2.0 },
        { kind: 'timed_spike', col: 10, row: 5, period: 3.2, activeDuration: 1.1, warningDuration: 0.65, phaseOffset: 0.0 },
        { kind: 'timed_spike', col: 14, row: 5, period: 3.2, activeDuration: 1.1, warningDuration: 0.65, phaseOffset: 1.6 },
        { kind: 'timed_spike', col: 11, row: 13, period: 3.0, activeDuration: 1.0, warningDuration: 0.65, phaseOffset: 0.5 },
        { kind: 'timed_spike', col: 13, row: 13, period: 3.0, activeDuration: 1.0, warningDuration: 0.65, phaseOffset: 2.0 },
      ],
    },
  ];

  function parseLevelMap(levelConfig) {
    const rows = levelConfig.grid.length;
    const cols = levelConfig.grid[0].length;
    let spawn = { col: 1, row: 1 };
    let terminal = { col: 20, row: 12 };
    const checkpoints = [];
    const cluePositions = {};

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ch = levelConfig.grid[r][c];
        if (ch === 'P') {
          spawn = { col: c, row: r };
        } else if (ch === 'T') {
          terminal = { col: c, row: r };
        } else if (ch === 'C') {
          checkpoints.push({ col: c, row: r, activated: false });
        } else if (ch >= '1' && ch <= '9') {
          cluePositions[Number(ch)] = { col: c, row: r };
        }
      }
    }

    return {
      ...levelConfig,
      rows,
      cols,
      spawn,
      terminal,
      checkpoints,
      cluePositions,
    };
  }

  FC.LEVELS = LEVELS;
  FC.parseLevelMap = parseLevelMap;
})((window.FC = window.FC || {}));
