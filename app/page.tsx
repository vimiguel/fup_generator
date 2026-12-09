import { saudacao } from "@/lib/ola";

export default function Home() {
  return (
    <main>
      <h1>{saudacao()}</h1>
    </main>
  );
}
