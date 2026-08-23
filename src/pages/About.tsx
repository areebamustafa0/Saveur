import { useStore } from '../store/useStore';
import { featured } from '../data/catalog';
import { ArrowRight } from 'lucide-react';

const PRINCIPLES = [
  {
    title: 'Tested before published',
    body: 'Our own recipes are cooked in a normal kitchen with normal equipment before they go up. If a step is fiddly, we say so.',
  },
  {
    title: 'Technique over trends',
    body: 'We explain why a step matters — why the pan comes off the heat, why the onion gets squeezed dry — so the method transfers to other dishes.',
  },
  {
    title: 'Honest about detail',
    body: 'Where we have verified timings, servings and notes, you will see them. Where we do not, we leave the field out rather than guess.',
  },
];

export default function About() {
  const { navigate } = useStore();

  return (
    <div className="page pb-16">
      <header className="pt-10 sm:pt-14 pb-10 max-w-[62ch]">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex items-center gap-2 text-[12.5px] text-ink-3">
            <li>
              <button onClick={() => navigate('home')} className="hover:text-clay-600 transition-colors">
                Home
              </button>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-ink-2 dark:text-paper-3 font-medium">About</li>
          </ol>
        </nav>
        <p className="eyebrow text-clay-600 dark:text-clay-400 mb-4">About Saveur</p>
        <h1 className="font-display text-[clamp(30px,5vw,48px)] leading-[1.06] font-600">
          Recipes worth cooking, written to be cooked
        </h1>
      </header>

      {/* Lede + image */}
      <div className="grid lg:grid-cols-[1.1fr_1fr] gap-8 lg:gap-14 items-start pb-14">
        <div className="max-w-[58ch] space-y-5 text-[15.5px] sm:text-[16.5px] leading-[1.75] text-ink-2 dark:text-paper-3">
          <p>
            Saveur is a small recipe publication. We write the kind of recipes you actually return to —
            a fast skillet dinner on a Tuesday, a pot of daal that feeds the week, something slower for
            a Sunday when you have the afternoon.
          </p>
          <p>
            Alongside our own tested recipes, the site draws on a wider community recipe library so
            there is always something new to browse. Recipes we have developed and tested ourselves are
            shown first, and they are the ones that carry full timings, tips and serving notes.
          </p>
          <p>
            There are no life stories before the ingredient list. The photograph, the ingredients and
            the method are the point.
          </p>
        </div>

        <figure className="rounded-2xl overflow-hidden bg-paper-2 dark:bg-night-2 lift">
          <img
            src={featured.image}
            alt="A finished dish from the Saveur kitchen"
            loading="lazy"
            decoding="async"
            className="w-full aspect-[4/3] object-cover"
          />
          <figcaption className="px-4 py-3 text-[12.5px] text-ink-3">
            From the kitchen — {featured.title}
          </figcaption>
        </figure>
      </div>

      {/* Principles */}
      <section aria-labelledby="principles" className="pt-12 border-t hairline">
        <h2 id="principles" className="section-title mb-8">
          How we work
        </h2>
        <div className="grid sm:grid-cols-3 gap-8 sm:gap-7">
          {PRINCIPLES.map((p, i) => (
            <div key={p.title}>
              <span className="font-display text-[15px] font-600 text-clay-600 dark:text-clay-400 tabular-nums">
                0{i + 1}
              </span>
              <h3 className="font-display text-[19px] font-600 mt-2 mb-2">{p.title}</h3>
              <p className="text-[14px] leading-[1.7] text-ink-3">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mt-14 p-8 sm:p-10 rounded-2xl bg-paper-2 dark:bg-night-2 text-center">
        <h2 className="font-display text-[24px] sm:text-[28px] font-600 mb-3">Start with dinner tonight</h2>
        <p className="text-[14.5px] leading-relaxed text-ink-3 max-w-[46ch] mx-auto mb-6">
          Browse everything we have published, or jump straight to the recipes that take under thirty
          minutes.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={() => navigate('recipes')} className="btn-primary group">
            Browse recipes
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => navigate('recipes', 'col:thirty')} className="btn-outline">
            30-minute meals
          </button>
        </div>
      </section>
    </div>
  );
}
