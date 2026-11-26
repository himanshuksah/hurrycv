import { Link } from "@tanstack/react-router";

export function WorkspaceFooter() {
  const currentYear = new Date().getUTCFullYear();
  const copyrightYears = currentYear === 2026 ? "2026" : `2026 - ${currentYear}`;

  return <footer className="border-t border-border bg-background">
    <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-5 py-7 text-center text-sm text-muted-foreground lg:px-8">
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
        <Link to="/privacy" className="hover:text-primary">Privacy</Link>
        <Link to="/terms" className="hover:text-primary">Terms</Link>
        <Link to="/contact" className="hover:text-primary">Contact</Link>
      </div>
      <p><Link to="/" className="font-semibold text-primary hover:underline">HurryCV</Link> Copyright © {copyrightYears} All Rights Reserved. Created with <span aria-label="love" role="img">❤️</span> By <a href="https://technicalhimanshu.in/" target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">Technical Himanshu</a>.</p>
    </div>
  </footer>;
}