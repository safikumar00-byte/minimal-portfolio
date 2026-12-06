import { hexToRgbNorm } from "./ombry-math";

export interface ThemePalette {
  page: [number, number, number];
  ink: [number, number, number];
  muted: [number, number, number];
  rail: [number, number, number];
}

export const LIGHT_PALETTE: ThemePalette = {
  page: hexToRgbNorm("#fcf7fc"),
  ink: hexToRgbNorm("#4a1448"),
  muted: hexToRgbNorm("#8a6689"),
  rail: hexToRgbNorm("#dccedc"),
};

export const DARK_PALETTE: ThemePalette = {
  page: hexToRgbNorm("#4a1448"),
  ink: hexToRgbNorm("#fcf7fc"),
  muted: hexToRgbNorm("#a78aa6"),
  rail: hexToRgbNorm("#714670"),
};

const DROP_HELPER_GLSL = /* glsl */ `
uniform vec2 uViewport;
uniform float uDpr;
uniform float uDropActive;
uniform vec2 uDropOrigin;
uniform float uDropRadius;
uniform float uDropE;
uniform float uDropTime;
uniform vec3 uOldPage;
uniform vec3 uNewPage;
uniform vec3 uOldInk;
uniform vec3 uNewInk;
uniform vec3 uOldRail;
uniform vec3 uNewRail;

float evalDropMix() {
  if (uDropActive < 0.5) return 0.0;
  vec2 fragCss = vec2(gl_FragCoord.x / uDpr, uViewport.y - gl_FragCoord.y / uDpr);
  vec2 d = fragCss - uDropOrigin;
  float dist = length(d);
  float angle = atan(d.y, d.x);
  float r = uDropRadius * (1.0 + 0.05 * (1.0 - uDropE) * sin(3.0 * angle + uDropTime * 1.4));
  return 1.0 - smoothstep(r - 1.0, r + 1.0, dist);
}
`;

const BG_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const BG_FRAG = `#version 300 es
precision highp float;
${DROP_HELPER_GLSL}
out vec4 fragColor;
void main() {
  float m = evalDropMix();
  fragColor = vec4(mix(uOldPage, uNewPage, m), 1.0);
}
`;

const PRINT_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aUV;

uniform mat4 uProj;
uniform mat4 uView;
uniform float uCenter;
uniform vec2 uSize;
uniform float uK;
uniform float uR;
uniform float uSway;
uniform float uFlare;
uniform float uHemLift;

out vec2 vUV;
out vec3 vNormal;

vec3 evalSheetPos(vec2 uv) {
  float looseness = pow(uv.y, 1.7);
  float x = uCenter + (uv.x - 0.5) * uSize.x + uSway * looseness;
  float y = -uSize.y * uv.y + uHemLift * uv.y * uv.y;
  float px;
  float pz;
  float nx;
  float nz;
  if (abs(uK) < 0.000001) {
    px = x;
    pz = uR;
    nx = 0.0;
    nz = 1.0;
  } else {
    float theta = uK * x;
    float s = sin(theta);
    float c = cos(theta);
    float hs = sin(0.5 * theta);
    px = s / uK;
    pz = uR - (2.0 * hs * hs) / uK;
    nx = s;
    nz = c;
  }
  return vec3(px + nx * uFlare * looseness, y, pz + nz * uFlare * looseness);
}

void main() {
  vUV = aUV;
  vec3 pos = evalSheetPos(aUV);
  float eps = 0.02;
  vec3 pu = evalSheetPos(vec2(min(1.0, aUV.x + eps), aUV.y)) - evalSheetPos(vec2(max(0.0, aUV.x - eps), aUV.y));
  vec3 pv = evalSheetPos(vec2(aUV.x, min(1.0, aUV.y + eps))) - evalSheetPos(vec2(aUV.x, max(0.0, aUV.y - eps)));
  // v goes downward, u goes right: pv x pu points outward (+Z when flat)
  vNormal = normalize(cross(pv, pu));
  gl_Position = uProj * uView * vec4(pos, 1.0);
}
`;

const PRINT_FRAG = `#version 300 es
precision highp float;
${DROP_HELPER_GLSL}

in vec2 vUV;
in vec3 vNormal;

uniform sampler2D uTex;
uniform float uTexAspect;
uniform sampler2D uNextTex;
uniform float uNextAspect;
uniform vec2 uSize;
uniform vec2 uKeep;
uniform vec2 uNextKeep;
uniform float uBorder;
uniform float uRoll;
uniform float uSoakActive;
uniform float uSoakE;
uniform float uSoakElapsed;
uniform vec2 uSoakOrigin;
uniform float uSoakStart;
uniform float uSoakEnd;
uniform float uSoakTime;
uniform float uPrintPxH;

out vec4 fragColor;

vec2 coverUV(vec2 localUV, float boxAspect, float texAspect, vec2 keep) {
  if (texAspect <= 0.001 || boxAspect <= 0.001) return localUV;
  vec2 uv = localUV;
  if (texAspect > boxAspect) {
    float scaleX = boxAspect / texAspect;
    uv.x = keep.x * (1.0 - scaleX) + localUV.x * scaleX;
  } else {
    float scaleY = texAspect / boxAspect;
    uv.y = keep.y * (1.0 - scaleY) + localUV.y * scaleY;
  }
  return clamp(uv, 0.001, 0.999);
}

vec3 sampleSpiralBlur(
  sampler2D tex,
  vec2 uv,
  float spread,
  vec2 ddx,
  vec2 ddy
) {
  if (spread <= 1.02) {
    return texture(tex, uv).rgb;
  }
  vec2 wddx = ddx * (1.0 + 0.42 * (spread - 1.0));
  vec2 wddy = ddy * (1.0 + 0.42 * (spread - 1.0));
  float maxR = 0.62 * (spread - 1.0);
  vec2 texSize = vec2(textureSize(tex, 0));
  vec2 pxToUv = 1.0 / max(texSize, vec2(1.0));
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float r = sqrt((fi + 0.5) / 10.0) * maxR;
    float a = fi * 2.39996323;
    vec2 off = vec2(cos(a), sin(a)) * r * pxToUv;
    acc += textureGrad(tex, clamp(uv + off, 0.001, 0.999), wddx, wddy).rgb;
  }
  return acc * 0.1;
}

void main() {
  if (vUV.y > 1.0 - uRoll) discard;

  float frontFace = gl_FrontFacing ? 1.0 : 0.0;
  float sampleU = mix(1.0 - vUV.x, vUV.x, frontFace);
  vec2 sheetUV = vec2(sampleU, vUV.y);

  // Border geometry
  float boxW = uSize.x;
  float boxH = uSize.y;
  float insetSide = uBorder > 0.5 ? 0.062 : 0.0;
  float insetTop = uBorder > 0.5 ? (0.062 * boxW / max(1.0, boxH)) : 0.0;
  float insetBot = insetTop * 1.55;

  float innerX0 = insetSide;
  float innerX1 = 1.0 - insetSide;
  float innerY0 = insetTop;
  float innerY1 = 1.0 - insetBot;

  float inPhoto = 1.0;
  if (uBorder > 0.5) {
    float edgePxX = 1.2 / max(1.0, boxW);
    float edgePxY = 1.2 / max(1.0, boxH);
    float mx = smoothstep(innerX0 - edgePxX, innerX0 + edgePxX, sheetUV.x)
             * (1.0 - smoothstep(innerX1 - edgePxX, innerX1 + edgePxX, sheetUV.x));
    float my = smoothstep(innerY0 - edgePxY, innerY0 + edgePxY, sheetUV.y)
             * (1.0 - smoothstep(innerY1 - edgePxY, innerY1 + edgePxY, sheetUV.y));
    inPhoto = mx * my;
  }

  vec2 innerUV = clamp(
    vec2(
      (sheetUV.x - innerX0) / max(0.001, innerX1 - innerX0),
      (sheetUV.y - innerY0) / max(0.001, innerY1 - innerY0)
    ),
    0.0,
    1.0
  );
  float innerAspect = (boxW * max(0.01, innerX1 - innerX0)) / (boxH * max(0.01, innerY1 - innerY0));

  vec2 uvOld = coverUV(innerUV, innerAspect, uTexAspect, uKeep);
  vec2 uvNew = coverUV(innerUV, innerAspect, uNextAspect, uNextKeep);
  vec2 ddxOld = dFdx(uvOld);
  vec2 ddyOld = dFdy(uvOld);
  vec2 ddxNew = dFdx(uvNew);
  vec2 ddyNew = dFdy(uvNew);

  vec3 photoCol;
  if (uSoakActive > 0.5 && frontFace > 0.5) {
    vec2 posH = vec2(sheetUV.x * (boxW / max(1.0, boxH)), sheetUV.y);
    vec2 rel = posH - uSoakOrigin;
    float dist = length(rel);
    float ang = atan(rel.y, rel.x);
    float front = mix(uSoakStart, uSoakEnd, uSoakE);
    float wave = 0.03 * (1.0 - 0.7 * uSoakE);
    float d = dist - front - wave * sin(3.0 * ang + uSoakTime * 0.7);

    float band = d >= 0.0 ? smoothstep(0.0, 0.5, d) : smoothstep(0.0, 0.34, -d);
    float wetBase = 1.0 - band;
    float wetness = wetBase * wetBase * smoothstep(0.0, 0.14, uSoakElapsed);

    vec2 dir = dist > 0.0001 ? rel / dist : vec2(0.0, -1.0);
    vec2 uvPush = dir * (wetness * 0.02);
    vec2 pOldUV = clamp(uvOld - vec2(uvPush.x * (boxH / max(1.0, boxW)), uvPush.y), 0.001, 0.999);
    vec2 pNewUV = clamp(uvNew - vec2(uvPush.x * (boxH / max(1.0, boxW)), uvPush.y), 0.001, 0.999);

    float spread = 1.0 + (pow(2.0, 3.7 * wetness) - 1.0) * (uPrintPxH / 600.0);
    vec3 colOld = sampleSpiralBlur(uTex, pOldUV, spread, ddxOld, ddyOld);
    vec3 colNew = sampleSpiralBlur(uNextTex, pNewUV, spread, ddxNew, ddyNew);
    float oldShare = smoothstep(-0.26, 0.26, d);
    photoCol = mix(colNew, colOld, oldShare);
  } else {
    photoCol = texture(uTex, uvOld).rgb;
  }

  vec3 paperBorderCol = vec3(0.9608, 0.9490, 0.9647); // #f5f2f6
  vec3 surfaceCol = mix(paperBorderCol, photoCol, inPhoto);

  vec3 n = normalize(vNormal);
  if (frontFace < 0.5) n = -n;
  vec3 lightDir = normalize(vec3(-0.45, 0.35, 0.82));
  float shade = 0.9 + 0.12 * dot(n, lightDir);
  vec3 litCol = surfaceCol * shade;

  float dropMix = evalDropMix();
  vec3 pageCol = mix(uOldPage, uNewPage, dropMix);

  if (frontFace < 0.5) {
    float g = smoothstep(0.35, 0.9, pageCol.g);
    float backMix = mix(0.22, 0.70, g);
    litCol = mix(litCol, pageCol, backMix) + (1.0 - g) * 0.09;
  }

  fragColor = vec4(litCol, 1.0);
}
`;

const DOT_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aLocalPos;
layout(location = 1) in float aDotCenter;
layout(location = 2) in float aDotShear;
layout(location = 3) in float aVeilMix;

uniform mat4 uProj;
uniform mat4 uView;
uniform float uK;
uniform float uR;
uniform float uDotSize;
uniform float uDotY;
uniform float uZOffset;

out float vVeilMix;

void main() {
  vVeilMix = aVeilMix;
  // Shear top half only along rail tangent
  float shearWeight = max(0.0, aLocalPos.y + 0.5);
  float shearedX = aLocalPos.x * uDotSize + aDotShear * shearWeight;
  float y = uDotY + aLocalPos.y * uDotSize;

  float px;
  float pz;
  float tx;
  float tz;
  float nx;
  float nz;
  if (abs(uK) < 0.000001) {
    px = aDotCenter;
    pz = uR;
    tx = 1.0;
    tz = 0.0;
    nx = 0.0;
    nz = 1.0;
  } else {
    float theta = uK * aDotCenter;
    float s = sin(theta);
    float c = cos(theta);
    float hs = sin(0.5 * theta);
    px = s / uK;
    pz = uR - (2.0 * hs * hs) / uK;
    tx = c;
    tz = -s;
    nx = s;
    nz = c;
  }
  vec3 worldPos = vec3(px, y, pz) + vec3(tx, 0.0, tz) * shearedX + vec3(nx, 0.0, nz) * uZOffset;
  gl_Position = uProj * uView * vec4(worldPos, 1.0);
}
`;

const DOT_FRAG = `#version 300 es
precision highp float;
${DROP_HELPER_GLSL}
in float vVeilMix;
uniform float uForcePageColor;
out vec4 fragColor;
void main() {
  float m = evalDropMix();
  vec3 pageCol = mix(uOldPage, uNewPage, m);
  vec3 railCol = mix(uOldRail, uNewRail, m);
  vec3 col = uForcePageColor > 0.5 ? pageCol : mix(railCol, pageCol, clamp(vVeilMix, 0.0, 1.0));
  fragColor = vec4(col, 1.0);
}
`;

const SOLID_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aLocalPos;
uniform mat4 uProj;
uniform mat4 uView;
uniform vec3 uOrigin;
uniform float uSize;
void main() {
  vec3 worldPos = uOrigin + vec3(aLocalPos * uSize, 0.0);
  gl_Position = uProj * uView * vec4(worldPos, 1.0);
}
`;

const SOLID_FRAG = `#version 300 es
precision highp float;
${DROP_HELPER_GLSL}
uniform float uUseInk;
out vec4 fragColor;
void main() {
  float m = evalDropMix();
  vec3 col = uUseInk > 0.5 ? mix(uOldInk, uNewInk, m) : mix(uOldPage, uNewPage, m);
  fragColor = vec4(col, 1.0);
}
`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("Failed to create shader");
  gl.shaderSource(sh, source);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh) || "Shader compile error";
    gl.deleteShader(sh);
    throw new Error(log);
  }
  return sh;
}

function linkProgram(
  gl: WebGL2RenderingContext,
  vsSrc: string,
  fsSrc: string,
): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error("Failed to create program");
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog) || "Program link error";
    gl.deleteProgram(prog);
    throw new Error(log);
  }
  return prog;
}

function getUniforms(
  gl: WebGL2RenderingContext,
  prog: WebGLProgram,
  names: string[],
): Record<string, WebGLUniformLocation | null> {
  const out: Record<string, WebGLUniformLocation | null> = {};
  for (const name of names) {
    out[name] = gl.getUniformLocation(prog, name);
  }
  return out;
}

export interface OmbryGLContext {
  gl: WebGL2RenderingContext;
  bgProg: WebGLProgram;
  bgUniforms: Record<string, WebGLUniformLocation | null>;
  bgVao: WebGLVertexArrayObject;
  printProg: WebGLProgram;
  printUniforms: Record<string, WebGLUniformLocation | null>;
  printVao: WebGLVertexArrayObject;
  printIndexCount: number;
  dotProg: WebGLProgram;
  dotUniforms: Record<string, WebGLUniformLocation | null>;
  dotVao: WebGLVertexArrayObject;
  dotVertexCount: number;
  dotInstCenterBuf: WebGLBuffer;
  dotInstShearBuf: WebGLBuffer;
  dotInstVeilBuf: WebGLBuffer;
  solidProg: WebGLProgram;
  solidUniforms: Record<string, WebGLUniformLocation | null>;
  squareVao: WebGLVertexArrayObject;
  anisoExt: EXT_texture_filter_anisotropic | null;
  maxAniso: number;
  destroy: () => void;
}

const DROP_UNIFORM_NAMES = [
  "uViewport",
  "uDpr",
  "uDropActive",
  "uDropOrigin",
  "uDropRadius",
  "uDropE",
  "uDropTime",
  "uOldPage",
  "uNewPage",
  "uOldInk",
  "uNewInk",
  "uOldRail",
  "uNewRail",
];

export function initOmbryGL(gl: WebGL2RenderingContext): OmbryGLContext {
  const anisoExt = gl.getExtension("EXT_texture_filter_anisotropic");
  const maxAniso = anisoExt
    ? Math.min(8, gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1)
    : 1;

  // 1. Background full-screen quad
  const bgProg = linkProgram(gl, BG_VERT, BG_FRAG);
  const bgUniforms = getUniforms(gl, bgProg, DROP_UNIFORM_NAMES);
  const bgVao = gl.createVertexArray()!;
  gl.bindVertexArray(bgVao);
  const bgVbo = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, bgVbo);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, -1, 1, 1, 1, -1, -1, 1, 1, 1, -1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // 2. Print 12x14 grid mesh (CW front face from +Z)
  const printProg = linkProgram(gl, PRINT_VERT, PRINT_FRAG);
  const printUniforms = getUniforms(gl, printProg, [
    ...DROP_UNIFORM_NAMES,
    "uProj",
    "uView",
    "uCenter",
    "uSize",
    "uK",
    "uR",
    "uSway",
    "uFlare",
    "uHemLift",
    "uTex",
    "uTexAspect",
    "uNextTex",
    "uNextAspect",
    "uKeep",
    "uNextKeep",
    "uBorder",
    "uRoll",
    "uSoakActive",
    "uSoakE",
    "uSoakElapsed",
    "uSoakOrigin",
    "uSoakStart",
    "uSoakEnd",
    "uSoakTime",
    "uPrintPxH",
  ]);
  const cols = 12;
  const rows = 14;
  const verts: number[] = [];
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      verts.push(c / cols, r / rows);
    }
  }
  const indices: number[] = [];
  const stride = cols + 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i00 = r * stride + c;
      const i10 = i00 + 1;
      const i01 = i00 + stride;
      const i11 = i01 + 1;
      // CW winding looking from +Z (y goes downward as r increases)
      indices.push(i00, i10, i11, i00, i11, i01);
    }
  }
  const printVao = gl.createVertexArray()!;
  gl.bindVertexArray(printVao);
  const printVbo = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, printVbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const printIbo = gl.createBuffer()!;
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, printIbo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

  // 3. Instanced 10-sided polygon dots
  const dotProg = linkProgram(gl, DOT_VERT, DOT_FRAG);
  const dotUniforms = getUniforms(gl, dotProg, [
    ...DROP_UNIFORM_NAMES,
    "uProj",
    "uView",
    "uK",
    "uR",
    "uDotSize",
    "uDotY",
    "uZOffset",
    "uForcePageColor",
  ]);
  const dotSides = 10;
  const dotTris: number[] = [];
  for (let i = 0; i < dotSides; i++) {
    const a0 = (i / dotSides) * Math.PI * 2;
    const a1 = ((i + 1) / dotSides) * Math.PI * 2;
    // CW fan in XY when facing +Z: (0,0) -> (cos a1, sin a1) -> (cos a0, sin a0)
    dotTris.push(
      0,
      0,
      0.5 * Math.cos(a1),
      0.5 * Math.sin(a1),
      0.5 * Math.cos(a0),
      0.5 * Math.sin(a0),
    );
  }
  const dotVao = gl.createVertexArray()!;
  gl.bindVertexArray(dotVao);
  const dotShapeVbo = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, dotShapeVbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dotTris), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const dotInstCenterBuf = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, dotInstCenterBuf);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(1, 1);

  const dotInstShearBuf = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, dotInstShearBuf);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(2, 1);

  const dotInstVeilBuf = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, dotInstVeilBuf);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(3, 1);

  // 4. Solid square for marker
  const solidProg = linkProgram(gl, SOLID_VERT, SOLID_FRAG);
  const solidUniforms = getUniforms(gl, solidProg, [
    ...DROP_UNIFORM_NAMES,
    "uProj",
    "uView",
    "uOrigin",
    "uSize",
    "uUseInk",
  ]);
  const squareVao = gl.createVertexArray()!;
  gl.bindVertexArray(squareVao);
  const squareVbo = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, squareVbo);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([
      -0.5, -0.5, -0.5, 0.5, 0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5, -0.5,
    ]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  gl.bindVertexArray(null);

  return {
    gl,
    bgProg,
    bgUniforms,
    bgVao,
    printProg,
    printUniforms,
    printVao,
    printIndexCount: indices.length,
    dotProg,
    dotUniforms,
    dotVao,
    dotVertexCount: dotTris.length / 2,
    dotInstCenterBuf,
    dotInstShearBuf,
    dotInstVeilBuf,
    solidProg,
    solidUniforms,
    squareVao,
    anisoExt,
    maxAniso,
    destroy: () => {
      gl.deleteBuffer(bgVbo);
      gl.deleteVertexArray(bgVao);
      gl.deleteProgram(bgProg);
      gl.deleteBuffer(printVbo);
      gl.deleteBuffer(printIbo);
      gl.deleteVertexArray(printVao);
      gl.deleteProgram(printProg);
      gl.deleteBuffer(dotShapeVbo);
      gl.deleteBuffer(dotInstCenterBuf);
      gl.deleteBuffer(dotInstShearBuf);
      gl.deleteBuffer(dotInstVeilBuf);
      gl.deleteVertexArray(dotVao);
      gl.deleteProgram(dotProg);
      gl.deleteBuffer(squareVbo);
      gl.deleteVertexArray(squareVao);
      gl.deleteProgram(solidProg);
    },
  };
}

export function createPlaceholderTexture(
  gl: WebGL2RenderingContext,
  hex: string,
): WebGLTexture {
  const [r, g, b] = hexToRgbNorm(hex);
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([
      Math.round(r * 255),
      Math.round(g * 255),
      Math.round(b * 255),
      255,
    ]),
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return tex;
}

export function uploadCanvasTexture(
  ctx: OmbryGLContext,
  source: HTMLCanvasElement | HTMLImageElement,
): WebGLTexture {
  const { gl, anisoExt, maxAniso } = ctx;
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  if (anisoExt && maxAniso > 1) {
    gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
  }
  return tex;
}

export function makePerspectiveMatrix(
  fovYRad: number,
  aspect: number,
  near: number,
  far: number,
  shiftDownPx: number,
  viewportH: number,
): Float32Array {
  const f = 1 / Math.tan(fovYRad * 0.5);
  const nf = 1 / (near - far);
  const shiftNdc = (2 * shiftDownPx) / Math.max(1, viewportH);

  // Column-major 4x4 matrix
  const m = new Float32Array(16);
  m[0] = f / Math.max(0.01, aspect);
  m[5] = f;
  m[9] = shiftNdc;
  m[10] = (far + near) * nf;
  m[11] = -1;
  m[14] = 2 * far * near * nf;
  return m;
}

export function makeViewMatrix(
  eyeX: number,
  eyeY: number,
  eyeZ: number,
  targetX: number,
  targetY: number,
  targetZ: number,
): Float32Array {
  // lookAt with world up (0, 1, 0)
  let zx = eyeX - targetX;
  let zy = eyeY - targetY;
  let zz = eyeZ - targetZ;
  const zLen = Math.hypot(zx, zy, zz) || 1;
  zx /= zLen;
  zy /= zLen;
  zz /= zLen;

  // x = normalize(up x z)
  let xx = 1 * zz - 0 * zy;
  let xy = 0 * zx - 0 * zz;
  let xz = 0 * zy - 1 * zx;
  const xLen = Math.hypot(xx, xy, xz) || 1;
  xx /= xLen;
  xy /= xLen;
  xz /= xLen;

  // y = z x x
  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  const m = new Float32Array(16);
  m[0] = xx;
  m[1] = yx;
  m[2] = zx;
  m[3] = 0;

  m[4] = xy;
  m[5] = yy;
  m[6] = zy;
  m[7] = 0;

  m[8] = xz;
  m[9] = yz;
  m[10] = zz;
  m[11] = 0;

  m[12] = -(xx * eyeX + xy * eyeY + xz * eyeZ);
  m[13] = -(yx * eyeX + yy * eyeY + yz * eyeZ);
  m[14] = -(zx * eyeX + zy * eyeY + zz * eyeZ);
  m[15] = 1;
  return m;
}

export function projectToScreen(
  wx: number,
  wy: number,
  wz: number,
  proj: Float32Array,
  view: Float32Array,
  W: number,
  H: number,
): { x: number; y: number; depth: number; visible: boolean } {
  const vx = view[0] * wx + view[4] * wy + view[8] * wz + view[12];
  const vy = view[1] * wx + view[5] * wy + view[9] * wz + view[13];
  const vz = view[2] * wx + view[6] * wy + view[10] * wz + view[14];
  const vw = view[3] * wx + view[7] * wy + view[11] * wz + view[15];

  const cx = proj[0] * vx + proj[4] * vy + proj[8] * vz + proj[12] * vw;
  const cy = proj[1] * vx + proj[5] * vy + proj[9] * vz + proj[13] * vw;
  const cw = proj[3] * vx + proj[7] * vy + proj[11] * vz + proj[15] * vw;

  if (cw <= 1) {
    return { x: -9999, y: -9999, depth: -vz, visible: false };
  }
  const ndcX = cx / cw;
  const ndcY = cy / cw;
  return {
    x: (ndcX * 0.5 + 0.5) * W,
    y: (0.5 - ndcY * 0.5) * H,
    depth: -vz,
    visible: true,
  };
}
