export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`wrap ${className}`.trim()}>{children}</div>;
}
