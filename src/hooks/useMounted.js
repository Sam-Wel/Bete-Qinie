import { useEffect, useState } from "react";

// False on the first draw, true after. The web pages are pre-built without any ?query, so a
// page must draw that way first and only then follow the link (else React throws the
// pre-built page away with a hydration error).
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
