export const LZ_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const LZ_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
  mass: 0.9,
};

export const LZ_VIEWPORT = {
  once: true,
  margin: "-80px",
} as const;

export const lzReveal = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: LZ_EASE },
  },
};

export const scrollToSection = (id: string) => {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};
