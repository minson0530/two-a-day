// Dev-only: every animal, guest and item in the catalog, to check art quickly.
// Open http://localhost:5173/gallery while `npm run dev` is running.
import { Character } from '../art/Character';
import { Furniture } from '../art/Furniture';
import { characterProps, guestCharacterProps } from '../art/look';
import { ANIMALS, FURNITURE_SHAPES, type FurnitureShape } from '../art/registry';
import { catalog, itemPalette } from '../content/catalog';

export default function Gallery() {
  return (
    <main className="gallery">
      <h1 className="h1">Art gallery</h1>
      <p className="muted">Dev only. Every animal, guest and item in the catalog.</p>

      <h2 className="h2">Animals</h2>
      <div className="gallery-grid">
        {ANIMALS.map((a) => (
          <figure key={a} className="gallery-card">
            <Character animal={a} size={110} />
            <Character animal={a} size={56} crop="head" />
            <figcaption>{a}</figcaption>
          </figure>
        ))}
      </div>

      <h2 className="h2">Guests</h2>
      <div className="gallery-grid">
        {catalog.guests.map((g) => (
          <figure key={g.id} className={`gallery-card${g.rare ? ' rare' : ''}`}>
            <Character {...guestCharacterProps(g)} size={120} title={g.name} />
            <figcaption>
              <strong>{g.name}</strong> the {g.animal}
              <br />
              <span className="muted small">{g.theme}{g.rare ? ' · rare' : ''}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      {catalog.themes.map((t) => (
        <section key={t.id}>
          <h2 className="h2">
            {t.name}{' '}
            {Object.values(t.colors).map((c) => (
              <span key={c} className="swatch" style={{ background: c }} title={c} />
            ))}
          </h2>
          <div className="gallery-grid">
            {catalog.items
              .filter((i) => i.theme === t.id)
              .map((item) => (
                <figure key={item.id} className={`gallery-card rarity-${item.rarity}`}>
                  {item.kind === 'furniture' ? (
                    <Furniture shape={item.art.shape as FurnitureShape} palette={itemPalette(item)} size={96} />
                  ) : (
                    <Character {...characterProps('bear', { [item.kind]: item.id })} size={96} />
                  )}
                  <figcaption>
                    <strong>{item.name}</strong>
                    <br />
                    <span className="muted small">
                      {item.kind}
                      {item.slot ? ` · ${item.slot}` : ''} · {item.rarity} · {item.price}
                      {item.brings ? ` · brings ${item.brings}` : ''}
                    </span>
                  </figcaption>
                </figure>
              ))}
          </div>
        </section>
      ))}

      <h2 className="h2">Furniture shapes in every theme</h2>
      {catalog.themes.map((t) => (
        <div key={t.id} className="gallery-strip">
          {FURNITURE_SHAPES.map((s) => (
            <Furniture key={s} shape={s} palette={t.colors} size={64} title={`${s} (${t.name})`} />
          ))}
        </div>
      ))}
    </main>
  );
}
