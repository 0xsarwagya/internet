/** The page masthead already shows the package and its status. */
export function ProjectHero({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-display text-[clamp(1.5rem,3vw,2.125rem)] font-medium leading-[1.2] tracking-[-0.02em]">
      {children}
    </div>
  );
}
