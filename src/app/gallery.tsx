import { createRoot } from 'react-dom/client'
import '@fontsource-variable/outfit'
import '@fontsource-variable/figtree'
import '../tokens.css'
import '../styles.css'
import './app.css'
import { FIXTURES } from './fixtures'
import { SCREENS } from './screens'
import { CheerCard } from './cheer'
import { LogoPair } from '../logo'

const groups = [...new Set(FIXTURES.map((f) => f.group))]
createRoot(document.getElementById('root')!).render(
  <main className="gallery">
    <header><a className="logo" href="/"><LogoPair /></a><h1>Every screen</h1><p>All {FIXTURES.length} screens of the prototype. Select a name to open that screen and play on from there.</p></header>
    {groups.map((g) => (
      <section key={g}><h2>{g}</h2><div className="gallery-row">
        {FIXTURES.filter((f) => f.group === g).map((f) => { const View = SCREENS[f.screen]; return (
          <figure key={f.id}><figcaption><a href={`/app.html?screen=${f.id}`}>{f.label}</a></figcaption><div className="phone" inert data-screen={f.id}><div className="screen"><View s={f.state} act={() => {}} /></div><CheerCard s={f.state} act={() => {}} live={false} /></div></figure>
        ) })}
      </div></section>
    ))}
  </main>,
)
