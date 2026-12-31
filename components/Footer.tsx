import c from "@/data/site-contact.json";
import { ArrowUp } from "lucide-react";
export default function Footer() {
  return (
    <footer id="contact">
      <div>
        <h2>Get in touch</h2>
        <a href={"mailto:" + c.email}>{c.email}</a>
        <a href={c.telHref}>{c.phoneLabel}</a>
      </div>
      <div>
        <a href={c.whatsappHref}>WhatsApp ↗</a>
        <a href="https://www.instagram.com/constantin_meade/">Instagram ↗</a>
        <a href="https://www.facebook.com/profile.php?id=61561125930468">
          Facebook ↗
        </a>
      </div>
      <a href="#home" aria-label="Back to top" className="circle">
        <ArrowUp />
      </a>
      <small>
        © {new Date().getFullYear()} Snapshot Drone Services · Norfolk, UK
        <span className="credit">
          Drone animation adapted from{" "}
          <a href="https://sketchfab.com/3d-models/dji-mini-5-pro-a4e6514b077f42548e4bf226b4b65281">
            Dji mini 5 pro by mmiguelsantos013
          </a>{" "}
          (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
          ). Adapted lighting, textures, arm lettering and propellers.
        </span>
      </small>
    </footer>
  );
}
