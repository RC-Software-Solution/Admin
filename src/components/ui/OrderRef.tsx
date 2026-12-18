import { shortRef } from "../../utils/shortRef";

/** The short order reference the kitchen writes on the bag and the driver app shows (#6D7T). One click selects it for copying; hover shows the full id. */
export function OrderRef({ id }: { id: string }) {
  return (
    <span className="ui-ref" title={id}>
      {shortRef(id)}
    </span>
  );
}
