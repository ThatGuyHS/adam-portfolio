import Link from "next/link";
import { ServiceIcon } from "@components/Icons";
import userData from "@constants/data";
import services from "@constants/services";
import { BRIDGE_STORY, DIALOGUES } from "@constants/dialogues";
import { PLACES } from "@constants/places";
import { NPCS, STALLS } from "@constants/worldData";

// The village in plain text. This is what the server renders, what search
// engines index, and what visitors get when WebGL is unavailable or they've
// asked for reduced motion — so it has to carry the whole story on its own,
// not just apologise for the missing canvas.

/** Turn a dialogue tree into questions and answers by using each choice label
 *  that leads to a node as that node's heading. */
function asQuestions(dialogue) {
  const labels = new Map();
  Object.values(dialogue.nodes).forEach((node) => {
    node.choices.forEach((choice) => {
      if (choice.to && !labels.has(choice.to)) labels.set(choice.to, choice.label);
    });
  });

  return Object.entries(dialogue.nodes).map(([id, node]) => ({
    id,
    question: id === dialogue.start ? null : labels.get(id) ?? null,
    paragraphs: node.text,
  }));
}

/** The villager as they look in the scene, in the same coat and hat. The right
 *  half of every shape is shaded, like the low sun does it out there. */
function VillagerFigure({ id }) {
  const villager = NPCS.find((npc) => npc.id === id);
  if (!villager) return null;
  const { coat, trousers, skin, hat } = villager.colors;

  return (
    <svg viewBox="0 0 48 72" aria-hidden="true" className="h-[4.5rem] w-12 shrink-0">
      <path fill={trousers} d="M15 49h8v19h-8zM25 49h8v19h-8z" />
      <path fill={skin} d="M9 45h5v5H9zM34 45h5v5h-5z" />
      <path fill={coat} d="M16 26h16l4 26H12zM9 28h6l-1 18H8zM33 28h6l1 18h-6z" />
      <path fill={skin} d="M18 15h12l1 7-3 5h-8l-3-5z" />
      <path fill={hat} d="M24 3l10 11H14zM7 14h34l-4 4H11z" />
      <path
        fill="#000"
        opacity="0.14"
        d="M24 3l10 11h7l-4 4h-6l0 4-3 5h4l1 1h6l1 18-1 4h-5l0 2h-1v16h-8V27z"
      />
    </svg>
  );
}

/** Heading on the left, content on the right; stacked on smaller screens. */
function Section({ id, title, sunk = false, children }) {
  return (
    <section id={id} className={sunk ? "bg-sunk" : "bg-page"}>
      <div className="wrap grid gap-x-16 gap-y-8 py-16 md:py-24 lg:grid-cols-[20rem_1fr]">
        <h2 className="font-display text-title font-bold text-ink">{title}</h2>
        <div>{children}</div>
      </div>
    </section>
  );
}

export default function VillageGuide({ onEnter, canEnter, reason }) {
  return (
    <article className="bg-page text-body">
      <header className="wrap pb-16 pt-10 md:pb-24 md:pt-16">
        <h1 className="font-display text-display font-bold text-ink">
          The Village by the River
        </h1>
        <p className="mt-6 max-w-2xl text-lead">
          My CV, rebuilt as a place you can walk around. Five villagers live
          along a river, and each one tells a chapter of how {userData.name}{" "}
          went from running esports tournaments to writing the software behind
          them. The river runs with the timeline: upstream is 2017, downstream
          is today.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {canEnter && (
            <button type="button" onClick={onEnter} className="btn btn-primary">
              Enter the village
            </button>
          )}
          <Link href="/experience" className="btn btn-secondary">
            Read the plain CV instead
          </Link>
        </div>

        {reason && (
          <p className="mt-5 max-w-2xl text-sm text-muted">{reason}</p>
        )}
      </header>

      <section id="villagers" className="bg-sunk">
        <div className="wrap py-16 md:py-24">
          <h2 className="font-display text-title font-bold text-ink">
            The five villagers
          </h2>
          <div className="mt-10 md:mt-12">
            {Object.entries(DIALOGUES).map(([id, dialogue]) => (
              <div
                key={id}
                className="grid gap-x-16 gap-y-8 border-t border-line py-12 last:pb-0 md:py-16 lg:grid-cols-[20rem_1fr]"
              >
                <div>
                  <div className="flex items-end gap-4">
                    <VillagerFigure id={id} />
                    <div>
                      <h3 className="font-display text-heading font-bold text-ink">
                        {dialogue.name}, {dialogue.title}
                      </h3>
                      <p className="mt-1 text-sm text-muted">{dialogue.place}</p>
                    </div>
                  </div>

                  {dialogue.roles.length > 0 && (
                    <ul className="mt-6 space-y-2.5 text-sm leading-relaxed">
                      {dialogue.roles.map((entry) => (
                        <li key={`${entry.title}-${entry.company}`}>
                          <strong className="font-semibold text-ink">
                            {entry.title}
                          </strong>
                          , {entry.company} —{" "}
                          <span className="whitespace-nowrap">{entry.year}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="max-w-prose space-y-8">
                  {asQuestions(dialogue).map((entry) => (
                    <div key={entry.id}>
                      {entry.question && (
                        <h4 className="mb-2 text-lg font-semibold leading-snug text-ink">
                          {entry.question}
                        </h4>
                      )}
                      <div className="space-y-3">
                        {entry.paragraphs.map((paragraph, i) => (
                          <p key={i} className="leading-relaxed">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Section id="bridge" title={BRIDGE_STORY.title}>
        <p className="max-w-prose text-lead">{BRIDGE_STORY.body}</p>
      </Section>

      <Section id="market" title="What's on the stalls" sunk>
        <div className="divide-y divide-line">
          {STALLS.map((stall) => (
            <div key={stall.id} className="py-8 first:pt-0 last:pb-0">
              <h3 className="font-display text-heading font-bold text-ink">
                {stall.sign}
              </h3>
              <p className="mt-2 max-w-prose leading-relaxed">{stall.blurb}</p>
              <ul className="mt-2 flex flex-wrap gap-x-6 md:mt-4 md:gap-y-2">
                {stall.projects.map((project) => (
                  <li key={project.title}>
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[2.75rem] items-center font-semibold text-ink underline decoration-line decoration-2 underline-offset-4 transition-colors duration-150 hover:decoration-ink md:min-h-0"
                    >
                      {project.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="noticeboard" title="The notice board">
        <ul className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {services.map((service) => (
            <li key={service.title}>
              <h3 className="font-semibold text-ink">
                <ServiceIcon
                  name={service.icon}
                  className="mr-2 inline h-5 w-5 align-[-0.2em]"
                />
                {service.title}
              </h3>
              <p className="mt-1.5 max-w-prose leading-relaxed">
                {service.shortDescription}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-10">
          <Link href="/services" className="link inline-block py-2.5 md:py-0">
            Full service details
          </Link>
        </p>
      </Section>

      <Section id="valley" title="Around the valley" sunk>
        <ul className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {PLACES.map((place) => (
            <li key={place.id}>
              <h3 className="font-semibold text-ink">{place.name}</h3>
              <p className="mt-1.5 max-w-prose leading-relaxed">{place.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="post" title="Send word">
        <p className="max-w-prose text-lead">
          {userData.name} is in {userData.address}. Reach him at{" "}
          <a className="link" href={`mailto:${userData.email}`}>
            {userData.email}
          </a>
          , on{" "}
          <a
            className="link"
            href={userData.socialLinks.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </a>
          , or through the{" "}
          <Link className="link" href="/contact">
            contact form
          </Link>
          .
        </p>
      </Section>
    </article>
  );
}
