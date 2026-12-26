const PREFIX = "hamaad_10th_";

// Removes what this visitor saved, then loads the original demo data again.
const resetDemo = () => {
  if (!window.confirm("سيتم مسح تعديلاتك وإرجاع البيانات الأصلية. متابعة؟")) return;
  Object.keys(localStorage)
    .filter((key) => key.startsWith(PREFIX))
    .forEach((key) => localStorage.removeItem(key));
  window.location.assign("/");
};

export default function DemoBar() {
  return (
    <aside
      aria-label="نسخة تجريبية"
      className="no-print flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 text-center text-xs"
      style={{ backgroundColor: "#111827", color: "#ffffff" }}
    >
      <span>
        <strong>نسخة تجريبية</strong> · البيانات كلها وهمية، وتعديلاتك محفوظة في متصفحك فقط.
      </span>
      <button type="button" onClick={resetDemo} className="cursor-pointer py-1 font-semibold underline underline-offset-4">
        إعادة ضبط التجربة
      </button>
    </aside>
  );
}
