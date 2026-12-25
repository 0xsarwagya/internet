import { IconTile } from "@/components/made/icon-tile";

import { Pane, Wire } from "./parts";
import { Focus, Show, Stage } from "./stage";

export function GhostScene() {
  return (
    <div className="scene scene--pair">
      <Pane title="browser">
        <div className="scene__ghost">
          <IconTile slug="ghost" title="Ghost" />
          <div>
            <p>ghost_1_crhg…</p>
            <p className="faint">private key: not extractable</p>
          </div>
        </div>
        <Show from={2}>
          <p>sign(challenge) → proof</p>
        </Show>
      </Pane>
      <div className="scene__wires">
        <Show from={1}><Wire label="← challenge" /></Show>
        <Show from={2}><Wire label="proof →" /></Show>
      </div>
      <Pane title="your server">
        <Show from={1}><p>createChallenge()</p></Show>
        <Show from={2}><p>verifyGhostProof(proof)</p></Show>
        <Show from={3} className="verdict"><p>result.ok, same ghost</p></Show>
        <p className="faint">users table: none</p>
      </Pane>
    </div>
  );
}

export function GhostStage() {
  return (
    <Stage
      heading="The same browser, tomorrow"
      beats={[
        { title: "First visit", detail: "The browser makes a key pair and keeps the private half to itself." },
        { title: "Your server asks", detail: "It sends a challenge that works once." },
        { title: "The browser signs", detail: "Only the proof travels. The key does not." },
        { title: "Same ghost", detail: "The signature checks out, so you know who came back." },
      ]}
    >
      <GhostScene />
    </Stage>
  );
}

export function HandoffStage({ qrSvg }: { qrSvg: string }) {
  const draft = "Finish this on my phone";
  return (
    <Stage
      heading="From this screen to that one"
      beats={[
        { title: "State here", detail: "A draft, a cart, a form: any JSON your app holds." },
        { title: "It becomes a code", detail: "create() packs it into a link or a QR code." },
        { title: "The other device reads it", detail: "The state sits after the #, so no server is sent it." },
        { title: "State there", detail: "receive() hands your app the same object." },
      ]}
    >
      <div className="scene scene--pair">
        <Pane title="laptop">
          <p className="field">{draft}</p>
          <Show from={1} className="qr">
            <div dangerouslySetInnerHTML={{ __html: qrSvg }} />
          </Show>
        </Pane>
        <div className="scene__wires">
          <Show from={2}><Wire label="#handoff=ho1_…" /></Show>
        </div>
        <Pane title="phone" className="pane--phone">
          <div className="swap">
            <Show from={2} until={3} className="viewfinder" />
            <Show from={3}><p className="field">{draft}</p></Show>
          </div>
          <Show from={3} className="verdict"><p>received</p></Show>
        </Pane>
      </div>
    </Stage>
  );
}

export function DurableLocalStage() {
  return (
    <Stage
      heading="It survives the refresh"
      beats={[
        { title: "Open a named value", detail: "Give it a name and what it starts as." },
        { title: "Change it", detail: "update() resolves once the value is committed." },
        { title: "Refresh", detail: "The page and its memory are gone." },
        { title: "Still there", detail: "The same name returns the last committed value." },
      ]}
    >
      <div className="scene scene--pair">
        <Pane title="tab">
          <div className="swap">
            <Show until={2}><p>open(&quot;workspace&quot;)</p></Show>
            <Show from={2} until={3}><p className="faint">reloading…</p></Show>
            <Show from={3}><p>open(&quot;workspace&quot;)</p></Show>
          </div>
          <div className="swap">
            <Show from={1} until={2}><p>update(title)</p></Show>
            <Show from={3} className="verdict"><p>title: &quot;Something&quot;</p></Show>
          </div>
        </Pane>
        <div className="scene__wires">
          <Show from={1} until={2}><Wire label="commit →" /></Show>
          <Show from={3}><Wire label="← value" /></Show>
        </div>
        <Pane title="IndexedDB">
          <p>workspace</p>
          <div className="swap">
            <Show until={1}><p>title: &quot;Untitled&quot;</p></Show>
            <Show from={1}><p>title: &quot;Something&quot;</p></Show>
          </div>
        </Pane>
      </div>
    </Stage>
  );
}

export function WebBleStage() {
  return (
    <Stage
      heading="One device, any runtime"
      beats={[
        { title: "Write it once", detail: "Your code names the service and reads the value." },
        { title: "In a browser", detail: "The native adapter goes through navigator.bluetooth." },
        { title: "In a test", detail: "The mock adapter answers from memory, with no radio." },
        { title: "Same answer", detail: "Your code never learned which one it was." },
      ]}
    >
      <div className="scene scene--pair">
        <Pane title="your app">
          <p>requestDevice(180f)</p>
          <p>getCharacteristic(2a19)</p>
          <p>readValue()</p>
          <Show from={3} className="verdict"><p>battery: 87%</p></Show>
        </Pane>
        <div className="scene__wires"><Wire label="createBluetooth" /></div>
        <div className="scene__stack">
          <Focus from={1} until={2}>
            <Pane title="adapters/native"><p className="faint">navigator.bluetooth</p></Pane>
          </Focus>
          <Focus from={2} until={3}>
            <Pane title="adapters/mock"><p className="faint">devices in memory</p></Pane>
          </Focus>
        </div>
      </div>
    </Stage>
  );
}

const RECEIPT_EVENTS = ["input.observed", "model.responded", "output.committed"];

export function ClinicalReceiptStage() {
  return (
    <Stage
      heading="Change one word, lose the seal"
      beats={[
        { title: "Record the run", detail: "Each step becomes an event with a hash of its own." },
        { title: "Sign the root", detail: "One signature covers every event." },
        { title: "Someone edits it", detail: "A single value changes, months later." },
        { title: "Verification fails", detail: "Offline, with only the receipt and a public key." },
      ]}
    >
      <div className="scene scene--pair">
        <Pane title="receipt">
          {RECEIPT_EVENTS.map((event, position) => (
            <div key={event} className="row">
              <span>{event}</span>
              <div className="swap">
                <Show until={position === 1 ? 2 : Infinity}><span className="faint">sha-256 ok</span></Show>
                {position === 1 ? <Show from={2}><mark>edited</mark></Show> : null}
              </div>
            </div>
          ))}
        </Pane>
        <div className="scene__wires">
          <Show from={1}><Wire label="Merkle root" /></Show>
        </div>
        <Pane title="verifyReceipt()">
          <Show from={1}><p>signature: Ed25519</p></Show>
          <div className="swap">
            <Show from={1} until={3}><p>integrity: valid</p></Show>
            <Show from={3} className="verdict"><p>integrity: broken</p></Show>
          </div>
        </Pane>
      </div>
    </Stage>
  );
}
