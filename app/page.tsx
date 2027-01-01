"use client";
import { useState, useRef } from "react";
import Image from "next/image";
import { ArrowUpRight, Plus } from "lucide-react";
import { SERVICE_SLUGS, services, type ServiceSlug } from "@/lib/site-services";
import Portfolio from "@/components/Portfolio";
import Enquiry from "@/components/Enquiry";
import cert from "@/data/home/pilot-certification.json";

export default function Page() {
  const [active, setActive] = useState<ServiceSlug | null>("photography");
  const enquiry = useRef<{ choose: (service: ServiceSlug) => void }>(null);
  return (
    <main>
      <Portfolio />
      <section id="services" className="section">
        <div className="section-head">
          <h2>Services</h2>
        </div>
        <div className="services">
          {SERVICE_SLUGS.map((slug) => {
            const service = services[slug],
              selected = active === slug;
            return (
              <div key={slug} className="service">
                <button
                  aria-expanded={selected}
                  aria-controls={"panel-" + slug}
                  onClick={(e) => {
                    const mobile = matchMedia("(max-width: 800px)").matches;
                    const button = e.currentTarget;
                    setActive(selected ? null : slug);
                    if (mobile && !selected)
                      requestAnimationFrame(() =>
                        button.scrollIntoView({ block: "start" }),
                      );
                  }}
                >
                  {service.name}
                  <span aria-hidden className="toggle-mark" />
                </button>
                <div
                  id={"panel-" + slug}
                  hidden={!selected}
                  className="preview"
                >
                  {service.video ? (
                    selected && (
                      <video
                        src={service.video}
                        poster={service.image}
                        aria-label={service.alt}
                        controls
                        playsInline
                        muted
                        autoPlay={!matchMedia("(prefers-reduced-motion: reduce)").matches}
                      />
                    )
                  ) : (
                    <Image
                      width={960}
                      height={540}
                      src={service.image}
                      alt={service.alt}
                      unoptimized
                    />
                  )}
                  <p>{service.description}</p>
                  <a
                    className="cta"
                    href="#quote"
                    onClick={() => enquiry.current?.choose(slug)}
                  >
                    Request a quote <ArrowUpRight />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <section className="section pilot" id="pilot">
        <Image
          src="/work/constantin.jpeg"
          width={1170}
          height={2532}
          sizes="(max-width: 800px) 90vw, 40vw"
          alt="Constantin Meade reaching towards a hovering drone in the mountains"
        />
        <div>
          <h2>Meet Constantin</h2>
          <p>
            I’m Constantin Meade, the pilot behind Snapshot. I photograph and
            film homes, businesses, landscapes and events around Bungay and
            across East Anglia. For larger productions, I can travel further
            afield by arrangement.
          </p>
          <p>
            When you get in touch, you’ll speak directly with me. Tell me what
            you’d like to capture and I’ll plan the flight around your location,
            timings and the shots that matter to you.
          </p>
          <details>
            <summary>
              My equipment <Plus />
            </summary>
            <div>
              <p>
                I use the DJI Mini 5 Pro for steady aerial shots and detailed
                stills, and the DJI Avata 2 for immersive flythroughs.
              </p>
            </div>
          </details>
          <details id="certification">
            <summary>
              Credentials & experience <Plus />
            </summary>
            <div>
              <p>
                3+ years of experience · 65+ flight hours · £3 million insurance
                cover
              </p>
              <a href={cert.verifyUrl}>
                UK CAA Flyer ID · {cert.categories.join(" / ")} ↗
              </a>
            </div>
          </details>
        </div>
      </section>
      <Enquiry ref={enquiry} />
    </main>
  );
}
