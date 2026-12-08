import p5 from "p5";
import { sketch } from "./sketch";
new p5(sketch, document.getElementById("canvas")!);

const close = document.getElementById("close");
const guide = document.getElementById("guide");

function closeGuide() {
  if (guide) guide.style.opacity = "0";
}

if (close) {
  close.onclick = closeGuide;
}

document.addEventListener("keydown", function (event) {
  if (event.key === "h" && guide) {
    guide.style.opacity = guide.style.opacity === "0" ? "1" : "0";
  }
});
