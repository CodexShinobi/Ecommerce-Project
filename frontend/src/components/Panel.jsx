import { useEffect, useRef } from "react";

// A native <dialog>, so focus trapping, Escape and stacking come built in.
const Panel = ({ open, onClose, label, side = "right", children }) => {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`panel panel-${side}`}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      {children}
    </dialog>
  );
};

export default Panel;
