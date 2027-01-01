"use client";
import { useId, type ReactNode } from "react";
import {
  LayoutGroup,
  MotionConfig,
  motion,
  useIsPresent,
  useReducedMotion,
} from "motion/react";

// Identities are local to one workspace, even with two previews on one page.
export function SpatialGroup({ children }: { children: ReactNode }) {
  const id = useId();
  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={id}>{children}</LayoutGroup>
    </MotionConfig>
  );
}

/** Keep the departing surface visible under its replacement, without a
 * second set of keyboard or pointer targets during the transition. */
export function SpatialLayer({
  children,
  className,
  foreground = false,
}: {
  children: ReactNode;
  className?: string;
  foreground?: boolean;
}) {
  const present = useIsPresent();
  const reduced = useReducedMotion();
  return (
    <motion.div
      inert={!present}
      className={className}
      initial={{ opacity: foreground ? 1 : 0.35 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{
        duration: reduced ? 0 : foreground ? 0.2 : 0.32,
        ease: [0.3, 0.05, 0.4, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
/** A stable identity links the two locations of one item. Use position-only
 * travel for list reordering, and reserve resizing for a detail surface. */
export function SpatialItem({
  identity,
  resize = false,
  delay = 0,
  className,
  children,
}: {
  identity: string;
  resize?: boolean;
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      layout={reduce ? false : resize ? true : "position"}
      layoutId={reduce ? undefined : identity}
      transition={{
        layout: {
          duration: reduce ? 0 : resize ? 0.42 : 0.46,
          delay: reduce ? 0 : delay,
          ease: [0.2, 0.76, 0.22, 1],
        },
      }}
    >
      {children}
    </motion.div>
  );
}
