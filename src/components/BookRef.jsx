// Book names and page numbers are for admins and editors: learners don't have the books.
// This is the one place that says who sees them. (About keeps its credits for everyone.)
import { useAuth } from "../context/AuthContext";
import { stripHeadingRefs, stripPageRefs } from "../lib/bookRefs";

export const useShowRefs = () => useAuth().canEdit;

export function BookRef({ children }) {
  return useShowRefs() ? children : null;
}

// For prose that carries "(p. 14)" inside it: cuts those out for everyone else.
export function usePlainRefs() {
  const show = useShowRefs();
  return (text) => (show ? text : stripPageRefs(text));
}

// The same for a section's heading, which may name its book outright.
export function useHeadingRefs() {
  const show = useShowRefs();
  return (text) => (show ? text : stripHeadingRefs(text));
}
