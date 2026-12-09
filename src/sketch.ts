/*  
    Functionality written by me in Dec 2024 using JavaScript on p5.js web editor.
    In Dec 2026 formatted by Claude 5.5 to use TypeScript and p5 library.
*/

import p5 from "p5";
import fontUrl from "./assets/fonts/font.ttf?url";
import showStatus from "./showStatus";

type AzAlt = [number, number, number];

interface Body {
  transparent(): void;
  opaque(): void;
}

const isTouch = window.matchMedia("(pointer: coarse)").matches;

export const sketch = (p: p5) => {
  let font: p5.Font;

  p.preload = () => {
    font = p.loadFont(fontUrl);
  };

  class Sun implements Body {
    size: number;
    pos: p5.Vector;
    coords: p5.Vector;
    ecliptic: p5.Vector;
    col: p5.Color;

    constructor(size: number) {
      this.size = size;
      this.pos = p.createVector(0, p.height / 2);
      this.coords = p.createVector(0, 0);
      this.ecliptic = p.createVector(0, 0);
      this.col = p.color(65, 100, 100, 1);
    }

    transparent(): void {
      this.col = p.color(65, 100, 100, 0.4);
    }

    opaque(): void {
      this.col = p.color(65, 100, 100, 1);
    }

    draw(screen: p5.Graphics | null = null): void {
      if (screen == null) {
        p.fill(this.col);
        p.circle(this.pos.x, this.pos.y, this.size);
      } else {
        screen.fill(this.col);
        screen.circle(this.pos.x, this.pos.y, this.size);
      }
    }

    // equatorial coords
    setCoords(timeSeconds: number): void {
      p.angleMode(p.DEGREES);
      const julian = timeSeconds / 86400 + 2440587.5;
      const L = (((julian - 72) % 365.25) / 365.25) * 360;
      const B = 0;

      const beta = B; // latitude (ecliptic geocentric)
      const lambda = L; // longitude (ecliptic geocentric)
      const epsilon = 23.4; // obliquity of the ecliptic

      // declination (equatorial geocentric)
      const delta = p.asin(
        p.cos(epsilon) * p.sin(beta) +
          p.sin(epsilon) * p.cos(beta) * p.sin(lambda),
      );

      // right ascension (equatorial geocentric)
      const RA = p.atan2(
        p.cos(beta) * p.sin(lambda) * p.cos(epsilon) -
          p.sin(beta) * p.sin(epsilon),
        p.cos(beta) * p.cos(lambda),
      );

      this.ecliptic.x = L;
      this.ecliptic.y = B;
      this.coords.x = RA;
      this.coords.y = delta;
      p.angleMode(p.RADIANS);
    }
  }

  class Moon implements Body {
    size: number;
    phase: number;
    pos: p5.Vector;
    coords: p5.Vector;
    ecliptic: p5.Vector;
    col: p5.Color;

    constructor(size: number, phase: number) {
      this.size = size;
      this.phase = phase;
      this.pos = p.createVector(0, p.height / 2);
      this.coords = p.createVector(0, 0);
      this.ecliptic = p.createVector(0, 0);
      this.col = p.color(0, 0, 100, 1);
    }

    opaque(): void {
      this.col = p.color(0, 0, 100, 1);
    }

    transparent(): void {
      this.col = p.color(0, 0, 100, 0.4);
    }

    draw(
      timeSeconds: number,
      isSouthern: boolean,
      screen: p5.Graphics | null = null,
    ): void {
      const currentPhase = phase(timeSeconds);
      this.phase = currentPhase;

      if (screen == null) {
        p.fill(this.col);
        p.circle(this.pos.x, this.pos.y, this.size);
        drawShadow(this, currentPhase, 50, isSouthern);
      } else {
        screen.fill(this.col);
        screen.circle(this.pos.x, this.pos.y, this.size);
        drawShadow(this, currentPhase, 50, isSouthern, screen);
      }
    }

    // equatorial coords
    setCoords(timeSeconds: number): void {
      p.angleMode(p.DEGREES);
      const julian = timeSeconds / 86400 + 2440587.5;

      // calculate moon's age in days
      let ip = normalize((julian - 2451550.1) / 29.530588853);

      ip = ip * 2 * Math.PI; // convert phase to radians

      // calculate moon's distance
      const dp = 2 * Math.PI * normalize((julian - 2451562.2) / 27.55454988);
      // (distance is calculated in the original but never used)
      // const distance = 60.4 - 3.3 * Math.cos(dp) - 0.6 * Math.cos(2 * ip - dp) - 0.5 * Math.cos(2 * ip);

      // calculate moon's ecliptic latitude
      const np = 2 * p.PI * normalize((julian - 2451565.2) / 27.212220817);
      const B = 5.1 * Math.sin(np);

      // calculate moon's ecliptic longitude
      const rp = normalize((julian - 2451555.8) / 27.321582241);
      const L =
        360 * rp +
        6.3 * Math.sin(dp) +
        1.3 * Math.sin(2 * ip - dp) +
        0.7 * Math.sin(2 * ip);

      const beta = B; // latitude (ecliptic geocentric)
      const lambda = L; // longitude (ecliptic geocentric)
      const epsilon = 23.4; // obliquity of the ecliptic

      // declination (equatorial geocentric)
      const delta = p.asin(
        p.cos(epsilon) * p.sin(beta) +
          p.sin(epsilon) * p.cos(beta) * p.sin(lambda),
      );

      // right ascension (equatorial geocentric)
      const RA = p.atan2(
        p.cos(beta) * p.sin(lambda) * p.cos(epsilon) -
          p.sin(beta) * p.sin(epsilon),
        p.cos(beta) * p.cos(lambda),
      );

      this.ecliptic.x = L;
      this.ecliptic.y = B;
      this.coords.x = RA;
      this.coords.y = delta;
    }
  }

  function circleX(
    y: number,
    size: number,
    centerX: number,
    centerY: number,
    proxToStraightShadow: number,
    moonSize: number,
    positive: boolean = true,
  ): number {
    const radius = size / 2;
    let dy = y - centerY;

    // Check if the given y is within the circle's range
    if (Math.abs(dy) > radius) {
      dy = radius * 0.99 - centerY;
      // return null; // y is outside the circle
    }
    // straighten top and bot of straight shadow
    const dx =
      Math.sqrt(radius * radius - dy * dy) +
      ((p.pow(p.abs((2 * dy) / moonSize), 2) * moonSize) / 25) *
        p.pow((0.25 - proxToStraightShadow) * 4, 10);
    // Return either the positive or negative x-coordinate
    return positive ? centerX + dx : centerX - dx;
  }

  function drawShadow(
    moon: Moon,
    currentPhase: number,
    res: number,
    isSouthern: boolean,
    screen: p5.Graphics | null = null,
  ): void {
    // southern hemisphere
    if (isSouthern) currentPhase = 1 - currentPhase;
    let secondHalfPhase = false;
    if (currentPhase > 0.5) {
      currentPhase = 1 - currentPhase;
      secondHalfPhase = true;
    }
    // slow shadow movement on the edges
    const phaseSpeedFunction = p.atan(8 * (currentPhase - 0.25)) / 4.45 + 0.25;
    const shadowSize =
      (1 +
        9 * p.pow((0.25 - p.abs(0.25 - (phaseSpeedFunction % 0.5))) * 4, 2.5)) *
      moon.size *
      1.05;
    let shadowPos =
      moon.pos.x +
      (1 - phaseSpeedFunction) * moon.size * 2 -
      moon.size -
      moon.size / 2;
    const negativeCircleShadow =
      currentPhase < 0.25 || currentPhase > 0.75 ? -1 : 1;
    const shadowCenter = shadowPos + (negativeCircleShadow * shadowSize) / 2;
    shadowPos =
      currentPhase < 0.5 ? shadowPos : shadowPos - shadowSize + moon.size;

    const target: p5 | p5.Graphics = screen ?? p;

    target.fill(skyCol);
    target.beginShape();

    for (let i = 0; i <= res; i++) {
      // evenly spread curve points
      const y =
        moon.pos.y -
        (moon.size * 1.05) / 2 +
        moon.size * 1.05 * (p.atan(4 * (i / res - 0.5)) / 2.24 + 0.5);

      const cx = circleX(
        y,
        shadowSize,
        shadowCenter,
        moon.pos.y,
        p.abs(phaseSpeedFunction - 0.25),
        moon.size,
        negativeCircleShadow == -1,
      );

      if (!secondHalfPhase) {
        target.curveVertex(cx, y);
      } else {
        target.curveVertex(2 * moon.pos.x - cx, y);
      }
    }

    if (!secondHalfPhase) {
      target.curveVertex(
        moon.pos.x + moon.size,
        moon.pos.y + (moon.size * 1.1) / 2,
      );
      target.curveVertex(
        moon.pos.x + moon.size,
        moon.pos.y - (moon.size * 1.1) / 2,
      );
    } else {
      target.curveVertex(
        moon.pos.x - moon.size,
        moon.pos.y + (moon.size * 1.1) / 2,
      );
      target.curveVertex(
        moon.pos.x - moon.size,
        moon.pos.y - (moon.size * 1.1) / 2,
      );
    }
    target.endShape(p.CLOSE);
  }

  function phase(time: number): number {
    const lunarCicle = 29.53058770576 * 86400;
    return ((time - 948454568) % lunarCicle) / lunarCicle;
  }

  function normalize(v: number): number {
    v = v - Math.floor(v);
    if (v < 0) {
      v = v + 1;
    }
    return v;
  }

  function equatorialToHorizon(
    RA: number,
    delta: number,
    latitude: number,
    longitude: number,
    timeSeconds: number,
    object: Body,
  ): AzAlt {
    p.angleMode(p.DEGREES);

    const julian = timeSeconds / 86400 + 2440587.5;

    const T = (julian - 2451545.0) / 36525;
    const GST =
      280.46061837 +
      360.98564736629 * (julian - 2451545) +
      0.000387933 * p.pow(T, 2) -
      p.pow(T, 3) / 38710000; // degrees

    // Local sidereal time (eastern longitudes positive, western negative)
    const LST = GST + longitude;

    // Local hour angle (degrees)
    const LHA = (LST - RA) % 360;

    // sky coordinates
    const altitude = p.asin(
      p.sin(delta) * p.sin(latitude) +
        p.cos(delta) * p.cos(latitude) * p.cos(LHA),
    );
    // flat projection
    let azimuth = -p.atan2(
      p.sin(LHA),
      p.cos(LHA) * p.sin(latitude) - p.tan(delta) * p.cos(latitude),
    );

    p.angleMode(p.RADIANS);

    // idk y its looking south and counterclockwise
    azimuth += 180;
    if (azimuth > 180) azimuth -= 360;
    azimuth *= -1;

    // transparent if behind
    if (
      (p.abs(azimuth) > 90 && latitude < 0) ||
      (p.abs(azimuth) < 90 && latitude >= 0)
    ) {
      object.transparent();
    } else {
      object.opaque();
    }

    return [azimuth, altitude, (azimuth + 360) % 360];
  }

  function sphereToFlat(
    azimuth: number,
    altitude: number,
    latitude: number,
    sWidth: number,
    fov: number,
    horizonHeight: number,
  ): p5.Vector {
    // project forward
    if (latitude < 0) {
      if (azimuth > 90) {
        azimuth = 180 - azimuth;
      }
      if (azimuth < -90) {
        azimuth = -180 - azimuth;
      }
    } else {
      if (azimuth < 90 && azimuth >= 0) {
        azimuth = 180 - azimuth;
      }
      if (azimuth > -90 && azimuth < 0) {
        azimuth = -180 - azimuth;
      }
    }

    // shift center to 180
    if (latitude >= 0) {
      azimuth += 180;
      if (azimuth > 180) azimuth -= 360;
    }

    // more spherical projection
    const x =
      sWidth / 2 +
      (azimuth / fov) * sWidth * (p.sqrt(90 * 90 - altitude * altitude) / 90);

    const y = horizonHeight - (altitude / 110) * horizonHeight;

    return p.createVector(x, y);
  }

  function drawTerrainMask(
    screen: p5.Graphics,
    skyCol: p5.Color,
    terrainTop: p5.Vector[],
    tWidth: number,
    tHeight: number,
  ): void {
    screen.fill(skyCol);
    screen.beginShape();

    for (let i = 0; i < terrainTop.length; i++) {
      screen.vertex(terrainTop[i].x, terrainTop[i].y);
    }

    screen.vertex(tWidth, tHeight);
    screen.vertex(0, tHeight);

    screen.endShape(p.CLOSE);
  }

  function drawTerrain(
    horizonHeight: number,
    vertRes: number,
    topRes: number,
    botRes: number,
    tWidth: number,
    tHeight: number,
    graphics: p5.Graphics,
  ): p5.Vector[] {
    const distScaling = 1.2;
    const top: p5.Vector[] = [];
    const xOffset = p.random(100000);

    for (let y = 0; y < vertRes; y++) {
      const maxX = botRes + (topRes - botRes) * (1 - y / vertRes);

      for (let x = 0; x < maxX; x++) {
        const noiseScale = (1 + y / vertRes) * tHeight * 0.2;
        const h =
          p.noise(((x + xOffset) / tWidth) * 15, (y / tHeight) * 20) *
          noiseScale;
        const terrY =
          horizonHeight +
          p.map(
            p.pow(y, distScaling),
            0,
            p.pow(vertRes - 1, distScaling),
            0,
            tHeight - horizonHeight + noiseScale,
          ) -
          h;

        if (y == 0) {
          top.push(p.createVector((x / (maxX - 1)) * tWidth, terrY));
        }

        p.fill(120, 0, 100);
        graphics.circle((x / (maxX - 1)) * tWidth, terrY, 2);
      }
    }

    return top;
  }

  function drawLineGuides(
    scr: p5.Graphics,
    scrWidth: number,
    horizonHeight: number,
  ): void {
    scr.stroke("white");
    scr.fill(0, 0, 0, 0);
    const topLine = (horizonHeight / 110) * 20;
    scr.line(0, horizonHeight, scrWidth, horizonHeight);
    scr.line(0, (horizonHeight / 110) * 20, scrWidth, topLine);
    scr.arc(
      scrWidth / 2,
      horizonHeight,
      scrWidth,
      (topLine - horizonHeight) * 2,
      p.PI,
      p.radians(360),
    );
    scr.noStroke();
  }

  function drawStats(
    x: number,
    y: number,
    scrWidth: number,
    size: number,
    col: string,
    stats: number[],
    annotations: string[],
  ): void {
    p.fill(col);
    p.textFont(font, size);
    p.textAlign(p.LEFT);
    p.text(annotations[0] + stats[0].toFixed(4), x + scrWidth * 0.17, y);
    p.text(
      annotations[3] + stats[3].toFixed(4),
      x + scrWidth * 0.17,
      y + size * 1.5,
    );

    p.text("Moon", x + scrWidth * 0.01, y);
    for (let i = 5; i < 12; i++) {
      p.text(
        annotations[i] + stats[i].toFixed(4),
        x + scrWidth * 0.01,
        y + size * 1.5 * (i - 4),
      );
    }

    p.textAlign(p.RIGHT);
    p.text(annotations[2] + stats[2].toFixed(4), x + scrWidth * 0.83, y);
    p.text(
      annotations[4] + stats[4].toFixed(4),
      x + scrWidth * 0.83,
      y + size * 1.5,
    );

    p.text("Sun", x + scrWidth * 0.99, y);
    for (let i = 12; i < stats.length; i++) {
      p.text(
        annotations[i] + stats[i].toFixed(4),
        x + scrWidth * 0.99,
        y + size * 1.5 * (i - 11),
      );
    }

    p.textAlign(p.CENTER);
    p.text(annotations[1] + stats[1].toFixed(4), x + scrWidth * 0.5, y);

    p.textAlign(p.LEFT);
  }

  function changeScreen(timeSeconds: number): void {
    lastBlink = timeSeconds;
    const index = p.int(p.random(lats.length));

    lats[index] = p.random(-90, 90);
    lons[index] = p.random(-180, 180);

    terrains[index] = p.createGraphics(scrWidth, scrHeight);
    terrains[index].strokeWeight(0.5);
    terrains[index].noStroke();
    terrainTops[index] = drawTerrain(
      horizonHeight + scrHeight * 0.05,
      (scrHeight - horizonHeight) / 2,
      scrWidth / 4,
      scrWidth / 8,
      scrWidth,
      scrHeight,
      terrains[index],
    );
  }

  function setupTerrains(): void {
    terrains = [];
    terrainTops = [];

    for (let i = 0; i < lats.length; i++) {
      terrains.push(p.createGraphics(scrWidth, scrHeight));
      terrains[i].strokeWeight(0.5);
      terrains[i].noStroke();
      terrainTops.push(
        drawTerrain(
          horizonHeight + scrHeight * 0.05,
          (scrHeight - horizonHeight) / 2,
          scrWidth / 4,
          scrWidth / 8,
          scrWidth,
          scrHeight,
          terrains[i],
        ),
      );
    }
  }

  p.keyPressed = async () => {
    if (p.key === "f") {
      const fs = p.fullscreen();
      p.fullscreen(!fs);
    }

    if (p.key === "t") {
      if (timelapseSpeed == 1) {
        millisAtSwitched = p.millis();
        timelapseSpeed = 1000;
        await showStatus("Speed 1000x");
      } else if (timelapseSpeed == 1000) {
        millisAtSwitched = p.millis();
        timelapseSpeed = 43200;
        await showStatus("Speed 43200x");
      } else {
        timelapseSpeed = 1;
        await showStatus("Speed 1x");
      }
      lastBlink = 0;
    }

    if (p.key == "m") {
      mode = (mode + 1) % 3; // was % 3

      if (mode == 0) {
        for (let i = 0; i < lats.length; i++) {
          lats[i] = lat;
          lons[i] = lon;
          timeOffsets[i] = i * 2592000;
        }
        await showStatus("Monthly mode");
      } else if (mode == 1) {
        for (let i = 0; i < lats.length; i++) {
          lats[i] = lat;
          lons[i] = lon;
          timeOffsets[i] = i * 86400;
        }
        await showStatus("Daily mode");
      } else {
        for (let i = 0; i < lats.length; i++) {
          lats[i] = p.random(-90, 90);
          lons[i] = p.random(-180, 180);
          timeOffsets[i] = 0;
        }
        await showStatus("Random geolocations");
      }
    }

    if (p.key == "p") {
      if (fps == 0) {
        p.frameRate(20);
        fps = 1;
        await showStatus("FPS: 20");
      } else if (fps == 1) {
        p.frameRate(60);
        fps = 2;
        await showStatus("FPS: 60");
      } else {
        p.frameRate(4);
        fps = 0;
        await showStatus("FPS: 4");
      }
    }
  };

  // touch controls, dont looke here
  p.mouseClicked = async () => {
    if (!isTouch) return;

    if (!p.fullscreen()) {
      p.fullscreen(true);
    } else {
      if (p.mouseX > (p.width / 3) * 2) {
        if (timelapseSpeed == 1) {
          millisAtSwitched = p.millis();
          timelapseSpeed = 1000;
          await showStatus("Speed 1000x");
        } else if (timelapseSpeed == 1000) {
          millisAtSwitched = p.millis();
          timelapseSpeed = 43200;
          await showStatus("Speed 43200x");
        } else {
          timelapseSpeed = 1;
          await showStatus("Speed 1x");
        }
      } else if (p.mouseX > p.width / 3) {
        mode = (mode + 1) % 3; // was % 3

        if (mode == 0) {
          for (let i = 0; i < lats.length; i++) {
            lats[i] = lat;
            lons[i] = lon;
            timeOffsets[i] = i * 2592000;
          }
          await showStatus("Monthly mode");
        } else if (mode == 1) {
          for (let i = 0; i < lats.length; i++) {
            lats[i] = lat;
            lons[i] = lon;
            timeOffsets[i] = i * 86400;
          }
          await showStatus("Daily mode");
        } else {
          for (let i = 0; i < lats.length; i++) {
            lats[i] = p.random(-90, 90);
            lons[i] = p.random(-180, 180);
            timeOffsets[i] = 0;
          }
          await showStatus("Random geolocations");
        }
      } else {
        if (p.abs(p.frameRate() - 4) < 1) {
          p.frameRate(20);
          await showStatus("FPS: 20");
        } else if (p.abs(p.frameRate() - 20) < 1) {
          p.frameRate(60);
          await showStatus("FPS: 60");
        } else {
          p.frameRate(4);
          await showStatus("FPS: 4");
        }
      }
    }
  };

  const unixTime: number = Date.now() / 1000;
  let moon: Moon;
  let sun: Sun;
  let skyCol: p5.Color;
  let mode = 0;
  const scr: p5.Graphics[] = [];
  const lat = 49.2097;
  const lon = 16.5983;
  const lats: number[] = [];
  const lons: number[] = [];
  const timeOffsets: number[] = [];
  let terrain: p5.Graphics;
  let terrainTop: p5.Vector[];
  let scrWidth: number;
  let scrHeight: number;
  let horizonHeight: number;
  let timelapseSpeed = 1;
  let millisAtSwitched = 0;
  let lastBlink = 0;
  const screensHor = isTouch ? 3 : 4;
  const screensVert = isTouch ? 2 : 3;
  const screensNumber = 30;
  const fov = 180;
  let terrains: p5.Graphics[] = [];
  let terrainTops: p5.Vector[][] = [];
  let fps = 2;

  p.setup = () => {
    p.frameRate(20);
    p.noStroke();
    if (isTouch) {
      p.createCanvas(p.displayWidth, p.displayHeight);
    } else {
      p.createCanvas(p.windowWidth, p.windowHeight);
    }
    p.colorMode(p.HSB);
    p.textFont(font, 20);
    p.noiseSeed(155);
    scrWidth = p.width / screensHor;
    scrHeight = p.height / screensVert;
    moon = new Moon(scrWidth / 15, 0);
    sun = new Sun(scrWidth / 15);
    horizonHeight = (3 / 4) * scrHeight;

    terrain = p.createGraphics(scrWidth, scrHeight);
    terrain.noStroke();
    terrainTop = drawTerrain(
      horizonHeight + scrHeight * 0.05,
      (scrHeight - horizonHeight) / 2,
      scrWidth / 4,
      scrWidth / 8,
      scrWidth,
      scrHeight,
      terrain,
    );

    for (let i = 0; i < screensNumber; i++) {
      scr.push(p.createGraphics(scrWidth, scrHeight));
      scr[i].strokeWeight(0.5);
      scr[i].noStroke();
      if (mode == 0) {
        lats.push(lat);
        lons.push(lon);
        timeOffsets.push(i * 2592000);
      } else {
        lats.push(p.random(-90, 90));
        lons.push(p.random(-180, 180));
        timeOffsets.push(0);
      }
    }

    setupTerrains();
  };

  p.draw = () => {
    let timeSeconds = unixTime + p.millis() * 0.001 * timelapseSpeed;
    if (timelapseSpeed != 1) {
      timeSeconds =
        unixTime +
        p.millis() * 0.001 +
        (p.millis() - millisAtSwitched) * 0.001 * timelapseSpeed;
    }

    if (mode == 2 && timeSeconds - lastBlink > 5 * timelapseSpeed) {
      changeScreen(timeSeconds);
    }

    for (let i = 0; i < screensNumber; i++) {
      moon.setCoords(timeSeconds + timeOffsets[i]);
      sun.setCoords(timeSeconds + timeOffsets[i]);
      const localTimeOffset = (lons[i] / 180) * 12 * 60 * 60;
      const localTime = timeSeconds + localTimeOffset + timeOffsets[i];
      const screenX = (i % screensHor) * scrWidth;
      const screenY = p.floor(i / screensHor) * scrHeight;

      const moonAa = equatorialToHorizon(
        moon.coords.x,
        moon.coords.y,
        lats[i],
        lons[i],
        timeSeconds + timeOffsets[i],
        moon,
      );

      const sunAa = equatorialToHorizon(
        sun.coords.x,
        sun.coords.y,
        lats[i],
        lons[i],
        timeSeconds + timeOffsets[i],
        sun,
      );

      moon.pos = sphereToFlat(
        moonAa[0],
        moonAa[1],
        lats[i],
        scrWidth,
        fov,
        horizonHeight,
      );
      sun.pos = sphereToFlat(
        sunAa[0],
        sunAa[1],
        lats[i],
        scrWidth,
        fov,
        horizonHeight,
      );

      skyCol = p.color(200, 50, 30 + p.atan((sunAa[1] / 90) * 5) * 95 * 0.4);
      scr[i].background(skyCol);

      moon.draw(timeSeconds + timeOffsets[i], lats[i] < 0, scr[i]);
      sun.draw(scr[i]);

      if (mode == 0 || mode == 1) {
        drawTerrainMask(scr[i], skyCol, terrainTop, scrWidth, scrHeight);
      } else {
        drawTerrainMask(scr[i], skyCol, terrainTops[i], scrWidth, scrHeight);
      }

      drawLineGuides(scr[i], scrWidth, horizonHeight);

      p.image(scr[i], screenX, screenY);

      if (mode == 0 || mode == 1) {
        p.image(terrain, screenX, screenY);
      } else {
        p.image(terrains[i], screenX, screenY);
      }

      drawStats(
        screenX + 1,
        screenY + 15,
        scrWidth,
        10,
        "white",
        [
          ((localTime % 86400) / 86400) * 24,
          (timeSeconds + timeOffsets[i]) / 86400 + 2440587.5,
          ((localTime % (86400 * 365.25)) / (86400 * 365.25)) * 12 + 1,
          lats[i],
          lons[i],
          (moon.phase + 0.5) % 1,
          moon.ecliptic.x,
          moon.ecliptic.y,
          moon.coords.x,
          moon.coords.y,
          moonAa[0],
          moonAa[1],
          sun.ecliptic.x,
          sun.ecliptic.y,
          sun.coords.x,
          sun.coords.y,
          sunAa[0],
          sunAa[1],
        ],
        [
          "T ",
          "JD ",
          "M ",
          "Lat ",
          "Lon ",
          "p ",
          "L ",
          "B ",
          "RA ",
          "d ",
          "Az ",
          "Al ",
          "L ",
          "B ",
          "RA ",
          "d ",
          "Az ",
          "Al ",
        ],
      );

      p.fill("white");
      if (lats[i] < 0) {
        p.textAlign(p.RIGHT);
        p.text("90°", screenX + scrWidth * 0.99, screenY + scrHeight * 0.65);
        p.textAlign(p.LEFT);
        p.text("270°", screenX + scrWidth * 0.01, screenY + scrHeight * 0.65);
      } else {
        p.textAlign(p.RIGHT);
        p.text("270°", screenX + scrWidth * 0.99, screenY + scrHeight * 0.65);
        p.textAlign(p.LEFT);
        p.text("90°", screenX + scrWidth * 0.01, screenY + scrHeight * 0.65);
      }
      p.textAlign(p.CENTER);
      p.text("90°", screenX + scrWidth * 0.5, screenY + (scrHeight / 110) * 20);
    }
  };
};
