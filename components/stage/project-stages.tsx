import { renderSVG } from "uqr";

import {
  ClinicalReceiptStage,
  DurableLocalStage,
  GhostStage,
  HandoffStage,
  WebBleStage,
} from "./library-scenes";
import { FyrmiraSchemaStage, NicheStage, OntolyStage } from "./tool-scenes";

const HANDOFF_DEMO_URL = "https://sarwagya.wtf/open-source/handoff/demo";

export const PROJECT_STAGES: Readonly<Record<string, React.ReactNode>> = {
  ghost: <GhostStage />,
  handoff: <HandoffStage qrSvg={renderSVG(HANDOFF_DEMO_URL)} />,
  "durable-local": <DurableLocalStage />,
  "agnostic-web-ble": <WebBleStage />,
  "clinical-receipt": <ClinicalReceiptStage />,
  ontoly: <OntolyStage />,
  "fyrmira-schema": <FyrmiraSchemaStage />,
  niche: <NicheStage />,
};
