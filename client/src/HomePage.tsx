import { useEffect, useState } from "react";
import { Link } from "react-router";

import { describeLeftToBuy, itemsOn } from "./home";
import { NO_SERVER } from "./messages";
import { formatFullDate, today, weekStartOf } from "./schedule/dates";
import { ASSIGNEE_LABELS, type ScheduleOccurrence } from "./schedule/types";
import type { ShoppingList } from "./shopping/types";

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Status ${res.status}`);
  return res.json();
}

type Loaded = { items: ScheduleOccurrence[]; list: ShoppingList };

export default function HomePage() {
  const [date] = useState(today);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      getJson<ScheduleOccurrence[]>(`/api/schedule?weekStart=${weekStartOf(date)}`),
      getJson<ShoppingList>("/api/shopping"),
    ])
      .then(([items, list]) => setLoaded({ items: itemsOn(date, items), list }))
      .catch(() => setError(NO_SERVER));
  }, [date]);

  if (error) return <p className="error">{error}</p>;
  return (
    <div className="home-page">
      <section className="home-card">
        {/* The link covers the whole card, but a screen reader hears only its short name. */}
        <h2>
          <Link to="/schedule">היום</Link>
        </h2>
        <p className="note">{formatFullDate(date)}</p>
        {loaded?.items.length === 0 && <p>אין פריטים להיום.</p>}
        {loaded && loaded.items.length > 0 && (
          <ul className="today-items">
            {loaded.items.map((item) => (
              <li key={item.id} className={`${item.assignee}${item.done ? " done" : ""}`}>
                {item.time && <time>{item.time}</time>}
                <span className="today-title">{item.title}</span>
                {item.done && <span className="visually-hidden">(בוצע)</span>}
                <span className="assignee">{ASSIGNEE_LABELS[item.assignee]}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="home-card">
        <h2>
          <Link to="/shopping">קניות</Link>
        </h2>
        {loaded && <p>{describeLeftToBuy(loaded.list.rows)}</p>}
      </section>
    </div>
  );
}
