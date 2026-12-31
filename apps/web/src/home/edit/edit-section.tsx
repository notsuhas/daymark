import { EDIT } from "../../content";
import { lookOf } from "../../ui/button";

/** Takes the link of a finished wallpaper. `edit-link.ts` opens its design. */
export function EditSection() {
  return (
    <section className="edit" id="edit">
      <div>
        <h2>{EDIT.title}</h2>
        <p>{EDIT.lead}</p>
      </div>
      <form noValidate>
        <div className="edit-row">
          {/* Without a name, the link is never sent anywhere, even if the script doesn't load. */}
          <input
            type="url"
            inputMode="url"
            autoComplete="off"
            aria-label={EDIT.field}
            aria-describedby="edit-problem"
            placeholder={EDIT.placeholder}
          />
          <button type="submit" className={lookOf({ variant: "secondary", size: "l" })}>
            {EDIT.action}
          </button>
        </div>
        <div id="edit-problem" role="status">
          <p hidden data-problem="unknown">
            {EDIT.unknown}
          </p>
          <p hidden data-problem="photo">
            {EDIT.photo}
          </p>
        </div>
      </form>
    </section>
  );
}
