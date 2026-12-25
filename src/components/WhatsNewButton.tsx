import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getSettings } from '../db';
import { mayHaveNews, unseenReleases } from '../domain/whatsNew';
import { hasLearnerData, markVersionSeen } from '../lib/whatsNew';
import { Modal } from './ui';

/**
 * "Apa yang baru" after an update (#71): a small button with a red dot while there are releases the
 * learner has not read; a click opens their notes, and closing them puts the button away until the
 * next release. Not for a new learner, and only on the dashboard, so never during an exam or a
 * practice. The release notes load only when there is something to show.
 */
export function WhatsNewButton() {
  const [open, setOpen] = useState(false);
  const releases = useLiveQuery(async () => {
    const lastSeen = (await getSettings()).lastSeenVersion;
    const hasData = lastSeen === undefined && (await hasLearnerData());
    if (!mayHaveNews(__APP_RELEASE__, lastSeen, hasData)) return [];
    const { CHANGELOG } = await import('../data/changelog');
    return unseenReleases(CHANGELOG, __APP_RELEASE__, lastSeen, hasData);
  }, []);
  if (!releases?.length) return null;

  const seen = () => {
    setOpen(false);
    void markVersionSeen(__APP_RELEASE__);
  };
  return (
    <>
      <button type="button" className="btn max-md:min-h-11" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <span aria-hidden className="h-2 w-2 rounded-full bg-red-600 dark:bg-red-400" />
        Apa yang baru
      </button>
      <Modal open={open} onClose={seen} title="Apa yang baru">
        <div className="space-y-4">
          {releases.map((r) => (
            <div key={r.version} className="space-y-1">
              <h3>Versi {r.version}</h3>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {r.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
          <Link className="btn btn-sm" to="/help?bagian=perubahan" onClick={seen}>
            Riwayat perubahan
          </Link>
        </div>
      </Modal>
    </>
  );
}
