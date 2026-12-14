import { useSavedData } from "./storage";
import OnePieceTracker from "./components/OnePieceTracker";

export default function App() {
  const [data, setData] = useSavedData();
  return <OnePieceTracker data={data} setData={setData} />;
}
