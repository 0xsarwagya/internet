struct View {
  size: vec2f,
  time: f32,
  strands: f32,
}

struct Connection {
  ends: vec4f,
  curl: f32,
  emphasis: f32,
  phase: f32,
  looseness: f32,
}

struct Ribbon {
  @builtin(position) position: vec4f,
  @location(0) across: f32,
  @location(1) along: f32,
  @location(2) @interpolate(flat) connection: u32,
  @location(3) @interpolate(flat) strand: f32,
}

@group(0) @binding(0) var<uniform> view: View;
@group(0) @binding(1) var<storage, read> connections: array<Connection>;

const SEGMENTS: f32 = 40.0;
const HALF_WIDTH: f32 = 1.5;
const TAU: f32 = 6.2831853;

fn point_on(connection: Connection, along: f32, strand: f32) -> vec2f {
  let start = connection.ends.xy;
  let end = connection.ends.zw;
  let run = end - start;
  let normal = vec2f(-run.y, run.x);
  let curl = connection.curl;
  let leave = start + run * 0.25 + normal * curl;
  let arrive = start + run * 0.75 + normal * curl * 0.6;
  let rest = 1.0 - along;
  let curve = rest * rest * rest * start
    + 3.0 * rest * rest * along * leave
    + 3.0 * rest * along * along * arrive
    + along * along * along * end;

  let spread = sin(along * TAU * 0.5);
  let wander = sin(along * TAU * 1.5 + connection.phase + strand * 5.0 + view.time * 0.55)
    + 0.5 * sin(along * TAU * 3.0 - connection.phase - strand * 3.0 + view.time * 0.34);
  let slack = mix(0.052, 0.012, max(connection.emphasis, 0.0));
  return (curve + normal * spread * slack * (strand * 1.4 + wander * 0.55)) * view.size;
}

@vertex
fn vs_main(@builtin(vertex_index) vertex: u32, @builtin(instance_index) instance: u32) -> Ribbon {
  let strands = u32(view.strands);
  let index = instance / strands;
  let strand = f32(instance % strands) / max(view.strands - 1.0, 1.0) * 2.0 - 1.0;
  let corner = vertex % 6u;
  let is_ahead = corner == 1u || corner == 2u || corner == 4u;
  let is_left = corner == 0u || corner == 1u || corner == 3u;
  let along = (f32(vertex / 6u) + select(0.0, 1.0, is_ahead)) / SEGMENTS;
  let across = select(-1.0, 1.0, is_left);

  let connection = connections[index];
  let here = point_on(connection, along, strand);
  let behind = point_on(connection, along - 0.01, strand);
  let ahead = point_on(connection, along + 0.01, strand);
  let direction = normalize(ahead - behind + vec2f(0.0001, 0.0));
  let place = here + vec2f(-direction.y, direction.x) * across * HALF_WIDTH;

  var ribbon: Ribbon;
  ribbon.position = vec4f(place.x / view.size.x * 2.0 - 1.0, 1.0 - place.y / view.size.y * 2.0, 0.0, 1.0);
  ribbon.across = across;
  ribbon.along = along;
  ribbon.connection = index;
  ribbon.strand = strand;
  return ribbon;
}

@fragment
fn fs_main(ribbon: Ribbon) -> @location(0) vec4f {
  let connection = connections[ribbon.connection];
  let edge = 1.0 - smoothstep(0.25, 1.0, abs(ribbon.across));
  let travel = fract(ribbon.along - view.time * 0.09 + connection.phase + ribbon.strand * 0.13);
  let signal = smoothstep(0.86, 1.0, travel);
  let broken = step(0.5, fract(ribbon.along * 24.0));
  let line = mix(1.0, broken, connection.looseness);

  let resting = 0.2 + signal * 0.55;
  let chosen = 0.62 + signal * 0.38;
  let faded = 0.05;
  let bright = select(
    mix(resting, faded, -connection.emphasis),
    mix(resting, chosen, connection.emphasis),
    connection.emphasis >= 0.0,
  );
  return vec4f(1.0) * (edge * line * bright);
}
