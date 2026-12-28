import userData from "@constants/data";
import React from "react";
import CareerChart, { LANES, laneOf, roleId } from "./CareerChart";
import { PageHeader } from "./ui";

// The entry a chart bar links to gets its title marked in the lane's colour.
const TARGET_WASH = {
  esports: "group-target:bg-wash-esports",
  test: "group-target:bg-wash-test",
  web: "group-target:bg-wash-web",
};

export default function Experience({ now }) {
  return (
    <section className="pb-16 md:pb-24">
      <PageHeader title="Experience">
        <p>
          Esports since 2017, QA since 2018 and frontend development since
          2022. The full version is in my{" "}
          <a href="/Adam_Peleback_CV.pdf" download className="link">
            resume (PDF)
          </a>
          .
        </p>
      </PageHeader>
      <div className="wrap">
        <CareerChart roles={userData.experience} now={now} />
        <ol className="mt-16 md:mt-24">
          {userData.experience.map((exp) => {
            const lane = laneOf(exp);
            const ongoing = exp.year.endsWith("present");
            return (
              <li
                key={roleId(exp)}
                id={roleId(exp)}
                className="group border-t border-line py-7 md:grid md:grid-cols-[13rem_1fr] md:gap-y-3 md:py-8 lg:grid-cols-[13rem_minmax(0,5fr)_minmax(0,7fr)]"
              >
                <p
                  className={`flex items-center gap-3 self-start text-[0.9375rem] md:h-8 ${
                    ongoing ? "font-semibold text-ink" : "text-muted"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mark ${LANES[lane].mark} ml-0.5 h-3 w-5 shrink-0`}
                  />
                  {exp.year}
                </p>
                <div className="mt-3 md:mt-0 lg:pr-12">
                  <h2 className="font-display text-heading font-bold text-ink">
                    <span className={`box-decoration-clone ${TARGET_WASH[lane]}`}>
                      {exp.title}
                    </span>
                  </h2>
                  <p className="mt-1">{exp.company}</p>
                </div>
                <p className="mt-3 max-w-[40rem] leading-relaxed md:col-start-2 md:mt-0 lg:col-start-3 lg:pt-1">
                  {exp.desc}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
