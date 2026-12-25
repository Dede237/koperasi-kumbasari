export default function LoadingComponent({ text = "Memuat data..." }) {
  return (
    <div className="flex items-center justify-center gap-3 py-3">
      <div className="h-8 w-8 lg:h-15 lg:w-15 animate-spin rounded-full border-4 border-(--color-primary) border-t-(--color-primary-gradient)"></div>
      <p className="text-lg">{text}</p>
    </div>
  );
}
