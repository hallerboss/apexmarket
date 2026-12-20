// Garment mockup definitions drawn in a 1000 x 1250 viewBox (4:5, same shape
// as the storefront product cards). `body` is filled with the chosen colour,
// `details` are decorative overlays, `printArea` is where the logo sits.
export const GARMENTS = [
  {
    id: "tee",
    label: "T-Shirt",
    body:
      "M 355 168 L 205 232 L 148 428 Q 143 452 168 460 L 268 492 L 305 392 L 305 1042 Q 305 1062 325 1062 L 675 1062 Q 695 1062 695 1042 L 695 392 L 732 492 L 832 460 Q 857 452 852 428 L 795 232 L 645 168 Q 500 288 355 168 Z",
    details: [
      { d: "M 378 182 Q 500 266 622 182", stroke: "rgba(0,0,0,0.10)", width: 14 },
      { d: "M 305 392 L 268 492", stroke: "rgba(0,0,0,0.06)", width: 4 },
      { d: "M 695 392 L 732 492", stroke: "rgba(0,0,0,0.06)", width: 4 },
    ],
    printArea: { x: 355, y: 310, w: 290, h: 360 },
    colors: [
      { name: "White", hex: "#ffffff" },
      { name: "Black", hex: "#141414" },
      { name: "Navy", hex: "#1e2a4a" },
      { name: "Sand", hex: "#e8d8c0" },
      { name: "Olive", hex: "#6b7a4f" },
      { name: "Red", hex: "#c0392b" },
    ],
  },
  {
    id: "hoodie",
    label: "Hoodie",
    body:
      "M 330 250 L 190 320 L 130 560 Q 126 586 152 594 L 262 622 L 300 500 L 300 1050 Q 300 1072 322 1072 L 678 1072 Q 700 1072 700 1050 L 700 500 L 738 622 L 848 594 Q 874 586 870 560 L 810 320 L 670 250 Q 500 372 330 250 Z",
    details: [
      { d: "M 340 252 Q 500 138 660 252 Q 500 344 340 252 Z", fill: "rgba(0,0,0,0.07)" },
      {
        d:
          "M 340 800 Q 340 778 362 778 L 638 778 Q 660 778 660 800 L 660 906 Q 660 936 628 936 L 372 936 Q 340 936 340 906 Z",
        stroke: "rgba(0,0,0,0.08)",
        width: 4,
      },
      { d: "M 452 306 L 446 486", stroke: "rgba(0,0,0,0.28)", width: 6 },
      { d: "M 548 306 L 554 486", stroke: "rgba(0,0,0,0.28)", width: 6 },
    ],
    printArea: { x: 350, y: 380, w: 300, h: 320 },
    colors: [
      { name: "Heather Grey", hex: "#9aa0a6" },
      { name: "Black", hex: "#1a1a1a" },
      { name: "Navy", hex: "#1e2a4a" },
      { name: "Forest", hex: "#2f4f3f" },
      { name: "Cream", hex: "#efe9df" },
      { name: "Burgundy", hex: "#6d1f2c" },
    ],
  },
  {
    id: "shirt",
    label: "Shirt",
    body:
      "M 350 175 L 200 240 L 120 640 Q 116 668 145 674 L 250 700 L 300 520 L 300 1060 Q 300 1082 322 1082 L 678 1082 Q 700 1082 700 1060 L 700 520 L 750 700 L 855 674 Q 884 668 880 640 L 800 240 L 650 175 L 500 300 Z",
    details: [
      { d: "M 356 176 L 500 296 L 436 168 Z", fill: "rgba(0,0,0,0.07)" },
      { d: "M 644 176 L 500 296 L 564 168 Z", fill: "rgba(0,0,0,0.07)" },
      { d: "M 500 300 L 500 1082", stroke: "rgba(0,0,0,0.10)", width: 4 },
    ],
    printArea: { x: 355, y: 360, w: 290, h: 320 },
    colors: [
      { name: "Light Blue", hex: "#b9d0e8" },
      { name: "White", hex: "#ffffff" },
      { name: "Black", hex: "#1a1a1a" },
      { name: "Sky", hex: "#cfe3f2" },
      { name: "Charcoal", hex: "#3a3f45" },
    ],
  },
];