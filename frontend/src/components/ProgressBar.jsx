import { motion } from 'framer-motion';

export default function ProgressBar({ currentStep, totalSteps, label }) {
  const pct = Math.min(100, Math.max(0, Math.round((currentStep / totalSteps) * 100)));

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-xs font-medium text-slate-400 mb-2">
        <span>{label || `Step ${currentStep} of ${totalSteps}`}</span>
        <span className="text-accent-cyan">{pct}%</span>
      </div>
      <div className="h-2 w-full rounded-full bg-surface-elevated overflow-hidden border border-border/60">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-accent-violet via-indigo-400 to-accent-cyan"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
