import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="relative">
        <div className="w-11 h-11 rounded-full border-2 border-accent-violet/20" />
        <Loader2 className="w-11 h-11 text-accent-violet animate-spin absolute inset-0" />
      </div>
      {label && <p className="text-sm text-slate-400 font-medium">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base">
        {content}
      </div>
    );
  }
  return content;
}
