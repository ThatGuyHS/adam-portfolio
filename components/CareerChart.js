import React from "react";

// A timeline of the roles in constants/data.js, drawn from their `year`
// strings: one marker stroke per role, one lane per kind of work.

// Class names are written out in full so Tailwind finds them.
export const LANES = {
  esports: { name: "Esports", mark: "mark-esports", bar: "bg-marker-esports" },
  test: { name: "QA", mark: "mark-test", bar: "bg-marker-test" },
  web: { name: "Web development", since: "frontend development", mark: "mark-web", bar: "bg-marker-web" },
};

// A role's lane follows from its title. Add new titles here.
const LANE_BY_TITLE = {
  "System Tester": "test",
  "QA Developer": "test",
  "QA Tester": "test",
  "Freelance Web Developer": "web",
  "Frontend Engineer": "web",
  "Frontend Developer": "web",
  "Head Admin BYOC": "esports",
  "Tournament Administrator": "esports",
  "General Member Board": "esports",
  "Director of Social Media and Written Content": "esports",
  "Esports Copywriter": "esports",
};

export function laneOf(role) {
  const lane = LANE_BY_TITLE[role.title];
  if (!lane) throw new Error(`CareerChart: no lane for the title "${role.title}"`);
  return lane;
}

export const roleId = (role) =>
  `${role.title} ${role.company}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Months are counted from year 0, so a difference of 12 is always a year.
const monthIndex = (year, month) => year * 12 + month;

// Reads "Sep 2025–present", "Mar–Aug 2025", "Nov 2024" and "2017–present".
// `start` is the first day of the first month and `end` the last day of the
// last one, so a role inside a single month is one month long. A year without
// a month starts in January. `now` is "YYYY-MM".
export function parsePeriod(text, now) {
  const point = "(?:([A-Z][a-z]{2}) ?)?(\\d{4})?";
  const match = text.match(new RegExp(`^${point}(?:–(?:(present)|${point}))?$`));
  const [, startMonth, startYear, present, endMonth, endYear] = match || [];
  const year = startYear || endYear;
  const known = [startMonth, endMonth].every((m) => !m || MONTHS.includes(m));
  if (!year || !known) throw new Error(`CareerChart: can't read the period "${text}"`);

  const start = monthIndex(+year, startMonth ? MONTHS.indexOf(startMonth) : 0);
  if (present) {
    const [nowYear, nowMonth] = now.split("-").map(Number);
    return { start, end: monthIndex(nowYear, nowMonth), ongoing: true };
  }
  const lastYear = +(endYear || year);
  const lastMonth = endYear ? endMonth : startMonth;
  return {
    start,
    end: monthIndex(lastYear, lastMonth ? MONTHS.indexOf(lastMonth) : 11) + 1,
    ongoing: false,
  };
}

// Slanted, slightly uneven ends like a chisel-tip highlighter. A stroke never
// loses more than 3px at an end, and short ones lose less.
const E1 = "min(1px, 4%)";
const E3 = "min(3px, 8%)";
const STROKES = [
  `polygon(${E3} 6%, 34% 0, 71% 5%, 100% 1%, calc(100% - ${E1}) 42%, calc(100% - ${E3}) 97%, 58% 100%, 22% 95%, 0 100%, ${E1} 52%)`,
  `polygon(${E1} 0, 27% 5%, 63% 0, calc(100% - ${E1}) 6%, 100% 48%, calc(100% - ${E3}) 100%, 66% 95%, 31% 100%, ${E1} 94%, 0 45%)`,
  `polygon(0 4%, 41% 0, 78% 6%, calc(100% - ${E3}) 0, calc(100% - ${E1}) 55%, 100% 95%, 73% 100%, 37% 94%, ${E3} 98%, ${E1} 48%)`,
];
// Ongoing roles are cut off straight at the chart's right edge, which is now.
const ONGOING_STROKE = `polygon(${E3} 6%, 34% 0, 71% 5%, 100% 1%, 100% 97%, 58% 100%, 22% 95%, 0 100%, ${E1} 52%)`;

// Text can't be measured on the server, so these are safe estimates for the
// narrowest screen each label style is used on.
const WIDE = { pxPerMonth: 5.8, pxPerChar: 7.4, padding: 20 };
const NARROW = { pxPerMonth: 2.6, pxPerChar: 6.8, padding: 16 };

// In the bar when the text fits, otherwise on the side with more room.
function placeLabel(text, { start, end }, { from, to }, size) {
  const width = text.length * size.pxPerChar + size.padding;
  if (width <= (end - start) * size.pxPerMonth) return "inside";
  return start - from > to - end ? "left" : "right";
}

// Phones only have room for every second year.
const everyOther = (i) => (i % 2 ? "hidden md:block" : "");

const percent = (value) => `${+value.toFixed(3)}%`;

function Label({ place, left, right, className, children }) {
  const style = {
    inside: { left },
    left: { right: `calc(100% - ${left})` },
    // The one-month minimum width can push a bar's end past its date.
    right: { left: `max(${right}, calc(${left} + 8px))` },
  }[place];
  return (
    <span
      style={style}
      className={`absolute top-0 flex h-full items-center whitespace-nowrap px-2.5 ${
        place === "inside" ? "text-marker-ink" : "text-body"
      } ${className}`}
    >
      {/* The page colour behind the text keeps the year lines out of it. */}
      <span className={place === "inside" ? "" : "-mx-1 bg-page px-1"}>{children}</span>
    </span>
  );
}

export default function CareerChart({ roles, now }) {
  const parsed = roles.map((role) => ({
    ...role,
    ...parsePeriod(role.year, now),
    lane: laneOf(role),
  }));
  const from = Math.min(...parsed.map((r) => r.start));
  const to = Math.max(...parsed.map((r) => r.end));
  const x = (month) => percent(((month - from) / (to - from)) * 100);
  const yearOf = (month) => Math.floor(month / 12);

  const lanes = Object.entries(LANES).map(([key, lane]) => ({
    ...lane,
    key,
    roles: parsed
      .filter((r) => r.lane === key)
      .sort((a, b) => a.start - b.start || b.end - a.end),
  }));
  const years = [];
  for (let y = yearOf(from); y * 12 < to; y++) years.push(y);

  return (
    <figure aria-labelledby="career-chart-summary">
      {/* The list below the chart holds every role with its dates, so screen
          readers only get the overview here. */}
      <figcaption id="career-chart-summary" className="sr-only">
        {lanes
          .map(({ name, since = name, roles: [first] }) => `${since} since ${yearOf(first.start)}`)
          .join(", ")}
        .
      </figcaption>
      <div aria-hidden="true" className="relative">
        <div className="absolute inset-0 lg:left-52">
          {years.map((year, i) => (
            <span
              key={year}
              style={{ left: x(year * 12) }}
              className={`absolute inset-y-0 w-px bg-line ${everyOther(i)}`}
            />
          ))}
          <span className="absolute inset-y-0 right-0 w-px bg-line" />
        </div>

        <div className="relative h-8 lg:ml-52">
          {years.map((year, i) => (
            <span
              key={year}
              style={{ left: x(year * 12) }}
              className={`absolute top-0 pl-1.5 text-sm tabular-nums text-muted ${
                to - year * 12 < 6 ? "hidden" : everyOther(i)
              }`}
            >
              {year}
            </span>
          ))}
        </div>

        {lanes.map((lane) => (
          <div
            key={lane.key}
            className="relative border-t border-line pb-3 pt-2 last:border-b lg:grid lg:grid-cols-[13rem_1fr] lg:py-3"
          >
            <p className="flex h-9 items-center gap-3 font-display text-lg font-bold text-ink lg:h-[1.875rem]">
              <span className={`mark ${lane.mark} ml-0.5 h-3 w-5 shrink-0`} />
              <span className="bg-page pr-2">{lane.name}</span>
            </p>
            <div>
              {lane.roles.map((role, i) => {
                const left = x(role.start);
                const right = x(role.end);
                const range = { from, to };
                const wide = placeLabel(`${role.title}, ${role.company}`, role, range, WIDE);
                const narrow = placeLabel(role.company, role, range, NARROW);
                return (
                  <div key={roleId(role)} className="relative h-[1.875rem]">
                    <a
                      href={`#${roleId(role)}`}
                      tabIndex={-1}
                      className="group pointer-events-none md:pointer-events-auto"
                    >
                      <span
                        style={{
                          left,
                          width: percent(((role.end - role.start) / (to - from)) * 100),
                          clipPath: role.ongoing ? ONGOING_STROKE : STROKES[i % STROKES.length],
                        }}
                        className={`absolute inset-y-[3px] min-w-[8px] [forced-color-adjust:none] ${lane.bar}`}
                      />
                      <Label
                        place={narrow}
                        left={left}
                        right={right}
                        className="text-[0.8125rem] font-medium md:hidden"
                      >
                        {role.company}
                      </Label>
                      <Label
                        place={wide}
                        left={left}
                        right={right}
                        className="hidden text-sm md:flex"
                      >
                        <span className="underline-offset-4 group-hover:underline">
                          <span
                            className={`font-semibold ${
                              wide === "inside" ? "" : "text-ink"
                            }`}
                          >
                            {role.title}
                          </span>
                          , {role.company}
                        </span>
                      </Label>
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}
