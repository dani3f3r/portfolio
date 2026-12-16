import { useId } from 'react'
import { motion } from 'framer-motion'

export default function Segmented({ options, value, onChange, label, className = '' }) {
  const id = useId()
  return (
    <div className={`seg ${className}`} role="group" aria-label={label}>
      {options.map((o, i) => (
        <button key={i} type="button" aria-pressed={i === value} onClick={() => onChange(i)}>
          {i === value && <motion.span layoutId={id} className="seg-thumb" transition={{ type: 'spring', bounce: 0, duration: 0.35 }} />}
          <span>{o}</span>
        </button>
      ))}
    </div>
  )
}
