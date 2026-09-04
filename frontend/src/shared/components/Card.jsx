import clsx from "clsx";

export default function Card({ children, className, ...props }) {
  return (
    <div className={clsx("bg-white rounded-xl shadow-card border border-gray-100 p-5", className)} {...props}>
      {children}
    </div>
  );
}