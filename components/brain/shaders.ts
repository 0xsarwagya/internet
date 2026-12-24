export const SURFACE_VERTEX = `
varying vec3 vNormal;
varying vec3 vToEye;
void main() {
  vec4 place = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalMatrix * normal;
  vToEye = -place.xyz;
  gl_Position = projectionMatrix * place;
}`;

/** Glass at rest, solid when lit. */
export const SURFACE_FRAGMENT = `
uniform float lit;
varying vec3 vNormal;
varying vec3 vToEye;
void main() {
  vec3 normal = normalize(vNormal);
  float facing = abs(dot(normal, normalize(vToEye)));
  float glass = pow(1.0 - facing, 2.2) * 0.42 + 0.012;
  float light = max(dot(normal, normalize(vec3(-0.4, 0.7, 0.6))), 0.0);
  float solid = (0.16 + 0.84 * light) * lit;
  float cover = min(lit * 1.6, 1.0);
  float bright = mix(glass, solid, cover);
  gl_FragColor = vec4(vec3(bright), max(bright, cover));
}`;

export const LINK_VERTEX = `
varying float vAlong;
void main() {
  vAlong = uv.x;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/** A faint line with a pulse running both ways. */
export const LINK_FRAGMENT = `
uniform float lit;
uniform float time;
uniform float phase;
varying float vAlong;
float pulse(float along) {
  return smoothstep(0.8, 1.0, fract(along - time * 0.22 + phase));
}
void main() {
  float bright = min((0.22 + max(pulse(vAlong), pulse(1.0 - vAlong + 0.5))) * lit, 1.0);
  gl_FragColor = vec4(vec3(bright), bright);
}`;
