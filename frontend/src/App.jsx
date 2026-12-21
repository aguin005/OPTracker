import { useSavedData } from "./storage";
import Tracker from "./components/Tracker";

export default function App() {
  const [data, setData] = useSavedData();
  return <Tracker data={data} setData={setData} />;
}
