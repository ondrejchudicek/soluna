import p5 from "p5";
import { sketch } from "./sketch";
new p5(sketch, document.getElementById("canvas")!);

const close = document.getElementById("close");
const guide = document.getElementById("guide");
const rotateWarning = document.getElementById("rotateWarning");
const closeRotateButton = document.getElementById("closeRotateButton");
const height = window.innerHeight;
const width = window.innerWidth;

function closeGuide() {
  if (guide) guide.style.opacity = "0";
}

function closeRotateWarning() {
  if (rotateWarning) {
    rotateWarning.style.opacity = "0";
    rotateWarning.style.pointerEvents = "none";
  }
}

if (close) {
  close.onclick = closeGuide;
}

if (closeRotateButton) {
  closeRotateButton.onclick = closeRotateWarning;
}

document.addEventListener("keydown", function (event) {
  if (event.key === "h" && guide) {
    guide.style.opacity = guide.style.opacity === "0" ? "1" : "0";
  }
});

if (width < height && rotateWarning) {
  rotateWarning.style.opacity = "1";
  rotateWarning.style.pointerEvents = "auto";
}
