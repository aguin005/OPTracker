import { count } from "../data";
import { useGlide } from "../hooks";

// A number that counts on to its new value. One more or one less shows straight
// away, since it's always rounded in the direction it's going.
export default function Count({ value }) {
  const shown = useGlide(value, { duration: 500 });
  return count(shown < value ? Math.ceil(shown) : Math.floor(shown));
}
