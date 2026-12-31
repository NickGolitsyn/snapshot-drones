"use client";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
export default function Navbar() {
  const [menu, open] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const scroll = () => setSolid(window.scrollY > 48);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") open(false);
    };
    scroll();
    window.addEventListener("scroll", scroll);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <header className={solid || menu ? "solid" : ""}>
      <a href="#home" className="brand" onClick={() => open(false)}>
        <span aria-hidden="true" />
        Snapshot
      </a>
      <nav id="navigation" className={menu ? "opened" : ""}>
        {Object.entries({
          gallery: "Work",
          services: "Services",
          pilot: "About",
          contact: "Contact",
        }).map(([id, name]) => (
          <a key={id} href={"#" + id} onClick={() => open(false)}>
            {name}
          </a>
        ))}
      </nav>
      <a className="cta" href="#quote" onClick={() => open(false)}>
        Request a quote <ArrowUpRight />
      </a>
      <button
        className="menu"
        aria-expanded={menu}
        aria-controls="navigation"
        aria-label="Menu"
        onClick={() => open(!menu)}
      >
        {menu ? <X /> : <Menu />}
      </button>
    </header>
  );
}
