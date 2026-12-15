import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Observer } from "gsap/Observer";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, Observer, ScrollTrigger, SplitText);

// One house style for every tween, so motion across the site reads as a system
// instead of each component inventing its own timing. Exponential ease-out:
// almost all of the distance is covered in the first third, which is what
// makes an entrance read as arriving rather than sliding.
gsap.defaults({ ease: "expo.out", duration: 0.9 });
ScrollTrigger.defaults({ toggleActions: "play none none reverse" });

export { gsap, Observer, ScrollTrigger, SplitText, useGSAP };
