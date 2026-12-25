import { INVITATION } from "@/content/links";
import { SITE } from "@/lib/site";

import { Section } from "./section";

/** How a page ends when the next step is a conversation. */
export function Invitation() {
  const { email } = SITE.person;
  return (
    <Section heading={INVITATION.heading}>
      <div>
        <p className="mb-5 max-w-prose">{INVITATION.text}</p>
        <a href={`mailto:${email}`} className="primary-button">
          {email}
        </a>
      </div>
    </Section>
  );
}
