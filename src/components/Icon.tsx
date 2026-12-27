import type { SVGProps } from "react";

export type IconName = "home" | "board" | "chef" | "book" | "stock" | "plus" | "check" | "clock" | "pin" | "snowflake" | "fridge" | "folder" | "arrow" | "list" | "info" | "package" | "lock" | "calculator" | "arrow-left" | "close";

const paths: Record<IconName, string> = {
  home: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z",
  board: "M4 4h16v16H4z M8 8h8 M8 12h8 M8 16h5",
  chef: "M6 20h12l-1-8H7z M8 12a4 4 0 1 1 8 0 M10 5a2 2 0 1 1 4 0",
  book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z M4 5.5v16.5 M8 7h8 M8 11h8",
  stock: "M3 7h18v14H3z M7 7V4h10v3 M7 11h.01 M12 11h.01 M17 11h.01",
  plus: "M12 5v14 M5 12h14",
  check: "m5 12 4 4L19 6",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z M12 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  snowflake: "M12 2v20 M4 6l16 12 M20 6 4 18 M8 2l4 4 4-4 M8 22l4-4 4 4",
  fridge: "M5 3h14v18H5z M5 11h14 M9 7v1 M9 15v2",
  folder: "M3 6h7l2 2h9v12H3z",
  arrow: "M7 17 17 7 M8 7h9v9",
  list: "M9 6h11 M9 12h11 M9 18h11 M4 6h.01 M4 12h.01 M4 18h.01",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 11v6 M12 7h.01",
  package: "m12 3 9 5-9 5-9-5 9-5z M3 8v9l9 5 9-5V8 M12 13v9",
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3",
  calculator: "M5 3h14v18H5z M8 7h8v3H8z M8 14h.01 M12 14h.01 M16 14h.01 M8 18h.01 M12 18h.01 M16 18h.01",
  "arrow-left": "M19 12H5 M12 19l-7-7 7-7",
  close: "M18 6 6 18 M6 6l12 12"
};

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 20, ...props }: IconProps) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d={paths[name]} />
    </svg>
  );
}
