export default function Home() {
  return (
    <main>
      <header>CreatorTrail <span>Local development</span></header>
      <section>
        <p className="label">TODAY · FOUNDATION</p>
        <h1>Make the next thing count.</h1>
        <p>Plan what to make, record where it goes, and keep the lessons worth repeating.</p>
        <p>This build checks the local app and database. Your offline pilot and its browser data are unchanged. Workspace setup, projects and backup import are not available here yet.</p>
        <a href="/api/health">Check database readiness</a>
      </section>
    </main>
  );
}
