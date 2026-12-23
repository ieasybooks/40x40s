import { Library } from "../features/library/Library";
import { ReadPage } from "../features/reader/Reader";
import { useSession } from "../lib/session";
export default function Home() {
  return useSession().wide ? <ReadPage id={0} home /> : <Library />;
}
