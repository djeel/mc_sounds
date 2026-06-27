import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <p className="text-5xl font-bold">404</p>
      <p className="text-sm text-muted-foreground">This page does not exist.</p>
      <Link to="/" className="btn">
        Back to sounds
      </Link>
    </div>
  );
}
