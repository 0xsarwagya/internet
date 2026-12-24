/** The page masthead already shows the package and its status. */
export function ProjectHero({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-medium text-ink">
      {children}
    </div>
  );
}
