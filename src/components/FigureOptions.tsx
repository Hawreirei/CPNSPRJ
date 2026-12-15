import { feedback } from '../domain/practice';
import type { OptionLabel, Question } from '../domain/types';
import { CellView } from './FigureView';
import { RichText } from './RichText';

/** Picture options as tiles in a row, each letter under its picture; marked once answered. */
export function FigureOptions({ q, chosen, onAnswer }: { q: Question; chosen?: OptionLabel; onAnswer: (l: OptionLabel) => void }) {
  const best = chosen ? feedback(q, chosen).best : [];
  return (
    <div key={q.id} className="mt-5 grid max-w-[31rem] grid-cols-5 gap-2 border-t border-slate-200 pt-4 sm:gap-2.5 dark:border-slate-700">
      {q.options.map((o) => {
        const ok = !!chosen && best.includes(o.label);
        const no = !!chosen && chosen === o.label && !ok;
        return (
          <button
            key={o.label}
            type="button"
            disabled={!!chosen}
            aria-pressed={chosen === o.label}
            onClick={() => onAnswer(o.label)}
            className="group flex flex-col-reverse items-center gap-1.5 rounded-lg disabled:cursor-default"
          >
            <span
              className={`grid h-6 w-6 place-items-center rounded-full border-2 text-xs font-extrabold ${
                ok
                  ? 'border-lulus bg-lulus text-white'
                  : no
                    ? 'border-red-600 bg-red-600 text-white dark:border-red-400 dark:bg-red-400 dark:text-slate-950'
                    : 'border-navy dark:border-slate-200'
              }`}
            >
              {o.label}
            </span>
            <span
              className={`pic-tile grid aspect-square w-full [&>span]:w-full place-items-center overflow-hidden rounded-lg bg-white transition dark:bg-slate-900 [&_svg]:h-auto [&_svg]:w-full ${
                ok
                  ? 'border-[2.5px] border-lulus'
                  : no
                    ? 'border-[2.5px] border-red-600 dark:border-red-400'
                    : `border-[1.5px] border-slate-300 dark:border-slate-600 ${chosen ? 'opacity-70' : 'group-hover:border-navy dark:group-hover:border-slate-200'}`
              }`}
            >
              {o.figure ? <CellView cell={o.figure} size={88} /> : <RichText text={o.text} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
