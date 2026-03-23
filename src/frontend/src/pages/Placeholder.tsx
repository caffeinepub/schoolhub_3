import { Construction } from "lucide-react";
import { motion } from "motion/react";

export function PlaceholderPage({ title }: { title: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground"
    >
      <Construction className="w-10 h-10" />
      <h2 className="text-xl font-bold text-foreground">{title}</h2>
      <p className="text-sm">This page is coming soon.</p>
    </motion.div>
  );
}
