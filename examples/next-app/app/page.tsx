import { PoiMap } from "../components/poi-map";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="mb-5 text-2xl font-bold tracking-tight">Map Kit Demo</h1>
      <PoiMap />
    </main>
  );
}
