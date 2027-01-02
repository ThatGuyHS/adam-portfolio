import React from "react";
import { getImageProps } from "next/image";
import Link from "next/link";

const ALT =
  "The village in 3D: a figure on a pier by the river, a red and white lighthouse, market stalls, a sailing boat, and a windmill on the hill behind";

// The picture is a screenshot of /3d with the interface hidden, only cropped.
// Phones get a tighter crop of the same frame, so the figure stays readable.
export default function VillageTeaser() {
  const {
    props: { srcSet: wideSrcSet, sizes: wideSizes },
  } = getImageProps({
    src: "/village-valley.jpg",
    alt: ALT,
    width: 2800,
    height: 1300,
    sizes: "(min-width: 1760px) 1720px, 100vw",
  });
  const { props: phone } = getImageProps({
    src: "/village-valley-phone.jpg",
    alt: ALT,
    width: 1200,
    height: 1230,
    sizes: "100vw",
  });

  return (
    // The link is stretched over the whole section, so the picture is
    // clickable too without a second link to the same place. The pressed
    // state must not use a transform: that would shrink the stretched area
    // back to the button in the middle of a click.
    <section className="relative bg-page pt-16 md:pt-24">
      <div className="wrap grid gap-x-12 gap-y-6 lg:grid-cols-2 lg:items-end">
        <h2 className="font-display text-display font-bold text-ink">
          The Village by the River
        </h2>
        <div>
          <p className="max-w-prose text-lead text-body">
            My CV, rebuilt as a place you can walk around. The river runs with
            the timeline: upstream is 2017, downstream is today.
          </p>
          <Link
            href="/3d"
            className="btn btn-primary mt-6 after:absolute after:inset-0 active:transform-none"
          >
            Enter the village
          </Link>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-[110rem] px-3 md:mt-14 md:px-5">
        <picture>
          <source
            media="(min-width: 640px)"
            srcSet={wideSrcSet}
            sizes={wideSizes}
            width={2800}
            height={1300}
          />
          <img {...phone} alt={ALT} className="h-auto w-full rounded-xl" />
        </picture>
      </div>
    </section>
  );
}
