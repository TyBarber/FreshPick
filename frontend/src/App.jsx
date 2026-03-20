import { useEffect, useMemo, useState } from 'react';

const seasonOptions = [
  { value: 'all', label: 'All Seasons' },
  { value: 'in-season', label: 'In Season' },
  { value: 'coming-soon', label: 'Coming Soon' },
  { value: 'leaving-season', label: 'Leaving Season' },
  { value: 'out-of-season', label: 'Out of Season' },
];

const categoryOptions = [
  { value: 'all', label: 'All Produce' },
  { value: 'fruit', label: 'Fruits' },
  { value: 'vegetable', label: 'Vegetables' },
];

const statusClassNames = {
  'in-season': 'bg-emerald-500 text-white',
  'coming-soon': 'bg-amber-300 text-slate-900',
  'leaving-season': 'bg-orange-300 text-slate-900',
  'out-of-season': 'bg-slate-200 text-slate-700',
};

const statusLabels = {
  'in-season': 'In Season',
  'coming-soon': 'Coming Soon',
  'leaving-season': 'Leaving Season',
  'out-of-season': 'Out of Season',
};

const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'long' });

function monthNumberToName(monthNumber) {
  return monthFormatter.format(new Date(2024, monthNumber - 1, 1));
}

function formatSeasonWindow(startMonth, endMonth) {
  return `${monthNumberToName(startMonth)} to ${monthNumberToName(endMonth)}`;
}

function ImagePlaceholder({ item }) {
  return (
    <div className="flex h-44 w-full items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.32),_transparent_34%),linear-gradient(135deg,_#f7fee7,_#fffbeb_55%,_#fff7ed)] p-6 text-center">
      <div>
        <p className="text-4xl font-black uppercase tracking-[0.2em] text-lime-800">
          {item.name.slice(0, 2)}
        </p>
        <p className="mt-3 text-sm text-slate-600">{item.imageNote}</p>
      </div>
    </div>
  );
}

function App() {
  const [produce, setProduce] = useState([]);
  const [regions, setRegions] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [season, setSeason] = useState('all');
  const [region, setRegion] = useState('northeast');
  const [selectedSlug, setSelectedSlug] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadRegions() {
      try {
        const response = await fetch('/api/regions');
        const data = await response.json();
        setRegions(data);
      } catch (requestError) {
        console.error(requestError);
      }
    }

    loadRegions();
  }, []);

  useEffect(() => {
    async function loadProduce() {
      try {
        setIsLoading(true);
        setError('');

        const params = new URLSearchParams({
          region,
          category,
          season,
          search,
        });

        const response = await fetch(`/api/produce?${params.toString()}`);

        if (!response.ok) {
          throw new Error('Unable to load produce data.');
        }

        const payload = await response.json();
        setProduce(payload.data);
      } catch (requestError) {
        console.error(requestError);
        setError('FreshPick could not load produce right now.');
      } finally {
        setIsLoading(false);
      }
    }

    loadProduce();
  }, [category, region, search, season]);

  useEffect(() => {
    if (!produce.find((item) => item.slug === selectedSlug)) {
      setSelectedSlug(produce[0]?.slug ?? null);
    }
  }, [produce, selectedSlug]);

  const selectedProduce = useMemo(
    () => produce.find((item) => item.slug === selectedSlug) ?? null,
    [produce, selectedSlug],
  );

  const activeRegion = regions.find((item) => item.id === region);

  function handleProduceCardKeyDown(event, slug) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setSelectedSlug(slug);
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(163,230,53,0.22),_transparent_26%),radial-gradient(circle_at_right,_rgba(251,191,36,0.22),_transparent_24%),linear-gradient(180deg,_#fffbeb_0%,_#f7fee7_34%,_#fff7ed_100%)] text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="overflow-hidden rounded-[2.25rem] border border-lime-100/80 bg-[linear-gradient(135deg,_rgba(255,255,255,0.95),_rgba(255,251,235,0.96)_48%,_rgba(236,253,245,0.94))] shadow-[0_28px_120px_rgba(15,23,42,0.12)] backdrop-blur">
          <div className="grid gap-10 px-6 py-8 lg:grid-cols-[1.4fr_0.9fr] lg:px-10 lg:py-10">
            <div>
              <p className="inline-flex rounded-full border border-lime-200 bg-lime-50 px-4 py-2 text-sm font-semibold uppercase tracking-[0.2em] text-lime-900 shadow-sm">
                FreshPick
              </p>
              <h1 className="mt-6 max-w-3xl text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
                Find what is in season where you live and shop with confidence.
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
                Browse fruits and vegetables by season, learn how to choose the best produce,
                and use region-aware data as the foundation for later store lookup features.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-3xl bg-lime-50 p-4">
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lime-900">
                    Region-aware
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Seasonality changes based on the part of the U.S. the user selects.
                  </p>
                </div>
                <div className="rounded-3xl bg-amber-50 p-4">
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-amber-900">
                    Picking Tips
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Every produce card includes guidance for choosing ripe, fresh items.
                  </p>
                </div>
                <div className="rounded-3xl bg-orange-50 p-4">
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-orange-900">
                    Resume-worthy
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    This starter is already shaped like a real product instead of a tutorial app.
                  </p>
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(160deg,_#1e293b,_#0f172a_56%,_#365314_130%)] p-6 text-white shadow-[0_28px_90px_rgba(15,23,42,0.35)]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(163,230,53,0.26),_transparent_30%),radial-gradient(circle_at_bottom_left,_rgba(251,191,36,0.2),_transparent_26%)]" />
              <div className="relative">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-lime-300">
                Seasonal Spotlight
              </p>
              <h2 className="mt-4 text-3xl font-black">Seasonal produce explorer</h2>
              <p className="mt-4 text-sm leading-7 text-slate-300">
                This is a strong MVP direction: visual browsing, location-aware seasonality,
                produce education, and a clean path to Google Places integration.
              </p>
              <div className="mt-8 rounded-3xl border border-white/10 bg-white/10 p-5 shadow-inner">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Next backend step</p>
                <p className="mt-2 text-sm text-slate-200">
                  Replace the seed array with PostgreSQL tables for produce, regions, and
                  seasonal windows once the UI shape feels right.
                </p>
              </div>
              <div className="mt-4 rounded-3xl border border-white/10 bg-white/10 p-5 shadow-inner">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Next product step</p>
                <p className="mt-2 text-sm text-slate-200">
                  Add a store-finder button that sends the current produce name and user
                  location into Google Places.
                </p>
              </div>
              </div>
            </div>
          </div>
        </header>

        <section className="mt-8 grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="rounded-[2rem] border border-lime-100 bg-[linear-gradient(180deg,_rgba(255,255,255,0.95),_rgba(247,254,231,0.82))] p-6 shadow-[0_22px_70px_rgba(15,23,42,0.08)]">
            <h2 className="text-xl font-bold">Browse Produce</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Start with the user&apos;s region, then narrow by category and season status.
              This mirrors how the data should be queried later in PostgreSQL.
            </p>

            <label className="mt-6 block text-sm font-semibold text-slate-700" htmlFor="region">
              Region
            </label>
            <select
              id="region"
              className="mt-2 w-full rounded-2xl border border-lime-200 bg-lime-50 px-4 py-3 outline-none transition focus:border-lime-400"
              value={region}
              onChange={(event) => setRegion(event.target.value)}
            >
              {regions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label className="mt-5 block text-sm font-semibold text-slate-700" htmlFor="search">
              Search
            </label>
            <input
              id="search"
              type="text"
              placeholder="Try strawberries or tomatoes"
              className="mt-2 w-full rounded-2xl border border-lime-200 bg-white px-4 py-3 outline-none transition focus:border-lime-400"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <div className="mt-5">
              <p className="text-sm font-semibold text-slate-700">Category</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {categoryOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      category === option.value
                        ? 'bg-lime-700 text-white'
                        : 'bg-lime-50 text-slate-700 hover:bg-lime-100'
                    }`}
                    onClick={() => setCategory(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="mt-5 block text-sm font-semibold text-slate-700" htmlFor="season">
              Season Status
            </label>
            <select
              id="season"
              className="mt-2 w-full rounded-2xl border border-lime-200 bg-white px-4 py-3 outline-none transition focus:border-lime-400"
              value={season}
              onChange={(event) => setSeason(event.target.value)}
            >
              {seasonOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <div className="mt-6 rounded-3xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                Learning Note
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Filtering on the server keeps your frontend simpler and prepares you for a real
                database-backed API.
              </p>
            </div>
          </aside>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <section>
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lime-700">
                    {activeRegion ? activeRegion.name : 'Loading region'}
                  </p>
                  <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">
                    Seasonal produce results
                  </h2>
                </div>
                <p className="text-sm text-slate-600">
                  {isLoading ? 'Loading produce...' : `${produce.length} item${produce.length === 1 ? '' : 's'} found`}
                </p>
              </div>

              {error ? (
                <div className="rounded-[2rem] border border-red-200 bg-red-50 p-6 text-red-700">
                  {error}
                </div>
              ) : null}

              <div className="grid gap-5 md:grid-cols-2">
                {produce.map((item) => (
                  <article
                    key={item.id}
                    className={`group relative isolate block w-full overflow-hidden rounded-[2rem] border bg-white p-0 text-left shadow-[0_20px_55px_rgba(15,23,42,0.07)] transition hover:-translate-y-1 hover:shadow-[0_28px_80px_rgba(15,23,42,0.14)] focus:outline-none ${
                      selectedSlug === item.slug
                        ? 'border-slate-300 shadow-[0_26px_75px_rgba(15,23,42,0.14)]'
                        : 'border-slate-200'
                    }`}
                    onClick={() => setSelectedSlug(item.slug)}
                    onKeyDown={(event) => handleProduceCardKeyDown(event, item.slug)}
                    role="button"
                    tabIndex={0}
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-44 w-full object-cover"
                      />
                    ) : (
                      <ImagePlaceholder item={item} />
                    )}

                    <div className="p-5">
                      <div className="flex min-w-0 flex-col items-start gap-3">
                        <h3 className="text-2xl font-bold text-slate-900">{item.name}</h3>
                        <span
                          className={`inline-flex max-w-full rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] ${statusClassNames[item.seasonStatus]}`}
                        >
                          {statusLabels[item.seasonStatus]}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">
                        {item.type}
                      </p>
                      <p className="mt-4 text-sm leading-7 text-slate-600">{item.shortDescription}</p>
                      <p className="mt-4 text-sm font-medium text-lime-800 transition group-hover:text-lime-900">
                        Peak window: {formatSeasonWindow(item.seasonStart, item.seasonEnd)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>

              {!isLoading && produce.length === 0 ? (
                <div className="rounded-[2rem] border border-dashed border-lime-300 bg-white/80 p-10 text-center">
                  <h3 className="text-xl font-bold text-slate-900">No produce matched those filters.</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    This is a good place later to suggest nearby seasonal alternatives or reset filters.
                  </p>
                </div>
              ) : null}
            </section>

            <aside className="relative overflow-hidden rounded-[2rem] border border-amber-100 bg-[linear-gradient(180deg,_rgba(255,255,255,0.98),_rgba(255,247,237,0.98))] p-6 shadow-[0_24px_85px_rgba(15,23,42,0.11)]">
              <div className="absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.28),_transparent_72%)]" />
              {selectedProduce ? (
                <div className="relative">
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
                    Produce Detail
                  </p>
                  <h2 className="mt-3 text-3xl font-black text-slate-900">{selectedProduce.name}</h2>
                  <p className="mt-3 leading-7 text-slate-600">{selectedProduce.shortDescription}</p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="rounded-full bg-lime-100 px-3 py-2 text-sm font-semibold text-lime-900">
                      {activeRegion?.name}
                    </span>
                    <span
                      className={`rounded-full px-3 py-2 text-sm font-semibold ${statusClassNames[selectedProduce.seasonStatus]}`}
                    >
                      {statusLabels[selectedProduce.seasonStatus]}
                    </span>
                  </div>

                  <div className="mt-6 rounded-[1.75rem] border border-slate-200 bg-white px-5 py-5 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      Best Buying Window
                    </p>
                        <p className="mt-3 text-2xl font-black tracking-tight text-slate-900">
                          {formatSeasonWindow(selectedProduce.seasonStart, selectedProduce.seasonEnd)}
                        </p>
                      </div>
                      <div className="h-12 w-1.5 rounded-full bg-[linear-gradient(180deg,_#65a30d,_#f59e0b)]" />
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      This is the strongest seasonal window for the selected region.
                    </p>
                  </div>

                  <div className="mt-6">
                    <h3 className="text-lg font-bold text-slate-900">How to pick it</h3>
                    <ul className="mt-3 space-y-3">
                      {selectedProduce.pickingTips.map((tip, index) => (
                        <li
                          key={tip}
                          className="flex gap-4 rounded-[1.4rem] border border-slate-200 bg-white px-4 py-4 text-sm leading-6 text-slate-700 shadow-[0_10px_24px_rgba(15,23,42,0.06)] transition hover:shadow-[0_14px_30px_rgba(15,23,42,0.09)]"
                        >
                          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white shadow-[0_10px_20px_rgba(15,23,42,0.18)]">
                            {index + 1}
                          </span>
                          <span>
                          {tip}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6">
                    <h3 className="text-lg font-bold text-slate-900">Storage tip</h3>
                    <p className="mt-3 rounded-[1.5rem] border border-slate-200 bg-[linear-gradient(180deg,_#ffffff,_#f8fafc)] px-4 py-4 text-sm leading-6 text-slate-700 shadow-[0_12px_28px_rgba(15,23,42,0.06)]">
                      {selectedProduce.storageTips}
                    </p>
                  </div>

                  <div className="mt-6">
                    <h3 className="text-lg font-bold text-slate-900">Where to buy</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      For now this is mock guidance. Later, connect this card to Google Places so
                      the app can search nearby stores based on the user&apos;s location.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {selectedProduce.buyFrom.map((location) => (
                        <span
                          key={location}
                          className="rounded-full border border-orange-200 bg-orange-100 px-3 py-2 text-sm font-semibold text-orange-900 shadow-sm"
                        >
                          {location}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="mt-5 w-full rounded-[1.35rem] bg-[linear-gradient(135deg,_#365314,_#4d7c0f)] px-4 py-4 text-sm font-bold uppercase tracking-[0.14em] text-white shadow-[0_18px_35px_rgba(77,124,15,0.28)] transition hover:translate-y-[-1px] hover:shadow-[0_22px_42px_rgba(77,124,15,0.36)]"
                    >
                      Find Nearby Stores
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center rounded-3xl bg-slate-50 p-8 text-center text-slate-500">
                  Select a produce card to see picking tips and season details.
                </div>
              )}
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;
