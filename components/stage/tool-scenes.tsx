import { Pane, Wire } from "./parts";
import { Focus, Show, Stage } from "./stage";

const GRAPH_NODES = [
  { id: "UserController", x: 90, y: 40, isAffected: true },
  { id: "UserService", x: 230, y: 90, isAffected: true },
  { id: "UserRepository", x: 380, y: 150, isAffected: true },
  { id: "AuthGuard", x: 90, y: 160, isAffected: true },
  { id: "MailService", x: 390, y: 40, isAffected: false },
];
const GRAPH_EDGES = ["M90 40L230 90", "M230 90L380 150", "M90 160L230 90", "M230 90L390 40"];

const SOURCE_FILES = ["user.controller.ts", "user.service.ts", "user.repository.ts", "auth.guard.ts", "mail.service.ts"];

function CodeGraph() {
  return (
    <svg viewBox="0 0 480 200" className="code-graph">
      {GRAPH_EDGES.map((path) => <path key={path} d={path} />)}
      {GRAPH_NODES.map(({ id, x, y, isAffected }) => (
        <g key={id} data-affected={isAffected || undefined}>
          <circle cx={x} cy={y} r="6" />
          <text x={x} y={y + 24} textAnchor="middle">{id}</text>
        </g>
      ))}
    </svg>
  );
}

export function OntolyScene() {
  return (
    <div className="scene">
      <Pane title="sh">
        <Show from={1}><p>ontoly build .</p></Show>
        <Show from={2}><p>ontoly impact UserRepository</p></Show>
      </Pane>
      <div className="swap">
        <Show until={1} className="file-list">
          {SOURCE_FILES.map((file) => <p key={file}>{file}</p>)}
        </Show>
        <Show from={1}>
          <Focus from={3} className="graph-answer">
            <CodeGraph />
          </Focus>
        </Show>
      </div>
    </div>
  );
}

export function OntolyStage() {
  return (
    <Stage
      heading="Ask before you change it"
      beats={[
        { title: "Your repository", detail: "Files, classes, routes and the calls between them." },
        { title: "Build the graph", detail: "The compiler API finds what exists. Nothing is guessed." },
        { title: "Ask a question", detail: "What depends on this repository class?" },
        { title: "Get the answer", detail: "Every dependent lights up, with the evidence for it." },
      ]}
    >
      <OntolyScene />
    </Stage>
  );
}

const GENERATED_FILES = [
  { name: "thermo.h", line: "int thermo_mode_set(enum thermo_mode mode);" },
  { name: "thermo.ts", line: 'thermo.mode.write("eco")' },
  { name: "thermo.md", line: "mode: 0 off, 1 eco, 2 boost" },
];

export function FyrmiraSchemaScene() {
  return (
    <div className="scene scene--pair">
      <Pane title="thermo.yaml">
        <p>battery: battery_level</p>
        <p>temperature: temperature</p>
        <p>interval: u16, ms</p>
        <Show from={1}><p><mark>mode: enum [off, eco, boost]</mark></p></Show>
      </Pane>
      <div className="scene__wires">
        <Show from={2}><Wire label="compile" /></Show>
      </div>
      <div className="scene__stack">
        {GENERATED_FILES.map(({ name, line }) => (
          <Pane key={name} title={name}>
            <Show from={2}><p>{line}</p></Show>
          </Pane>
        ))}
        <Show from={3} className="verdict"><p>compatible: mode is new</p></Show>
      </div>
    </div>
  );
}

export function FyrmiraSchemaStage() {
  return (
    <Stage
      heading="Add one line, update everything"
      beats={[
        { title: "Describe the device", detail: "One line of YAML for each value." },
        { title: "Add a mode", detail: "A new enum, next to the values you already ship." },
        { title: "Compile", detail: "Firmware, app and docs change together." },
        { title: "Check", detail: "It knows whether devices in the field can live with it." },
      ]}
    >
      <FyrmiraSchemaScene />
    </Stage>
  );
}

export function NicheStage() {
  return (
    <Stage
      heading="A notch that has something to say"
      beats={[
        { title: "Music is playing", detail: "The track and its levels sit beside the camera." },
        { title: "You change the volume", detail: "A small level, and no overlay across the screen." },
        { title: "A script has a question", detail: "It waits in the notch without taking your keyboard." },
        { title: "You answer", detail: "The reply goes back to the script, and it carries on." },
      ]}
    >
      <div className="scene">
        <div className="mac">
          <div className="mac__notch">
            <Show until={1} className="mac__state"><span>Now playing</span><span className="levels"><i /><i /><i /><i /></span></Show>
            <Show from={1} until={2} className="mac__state"><span>Volume</span><span className="level"><i /></span></Show>
            <Show from={2} until={3} className="mac__state mac__state--ask">
              <span>Deploy to production?</span>
              <span className="choices"><b>Deploy</b><b>Cancel</b></span>
            </Show>
            <Show from={3} className="mac__state"><span>Deploy</span><span>Sent</span></Show>
          </div>
          <Pane title="deploy.sh" className="mac__window">
            <Show from={2}><p>niche-ask.sh --choices &quot;Deploy,Cancel&quot; &quot;Deploy to production?&quot;</p></Show>
            <Show from={3} className="verdict"><p>Deploy</p></Show>
          </Pane>
        </div>
      </div>
    </Stage>
  );
}
