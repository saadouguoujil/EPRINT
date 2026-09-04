import clsx from "clsx";

const styles = {
  success: "bg-green-50 text-green-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-red-50 text-red-700",
  neutral: "bg-gray-100 text-gray-600",
};

export default function Badge({ children, variant = "neutral" }) {
  return (
    <span className={clsx("px-2.5 py-1 rounded-full text-xs font-medium", styles[variant])}>
      {children}
    </span>
  );
}