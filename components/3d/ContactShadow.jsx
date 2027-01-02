import { forwardRef } from "react";
import { cylGeo, mat } from "@components/3d/materials";

// A soft spot under the feet, for machines that draw no real shadows: without
// it people seem to hover.
const SPOT = { transparent: true, opacity: 0.24, depthWrite: false };

const ContactShadow = forwardRef(function ContactShadow(props, ref) {
  return (
    <mesh
      ref={ref}
      geometry={cylGeo(0.52, 0.52, 0.01, 14)}
      material={mat("#1f3326", SPOT)}
      dispose={null}
      {...props}
    />
  );
});

export default ContactShadow;
