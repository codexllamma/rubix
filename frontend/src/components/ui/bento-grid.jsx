import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";


export const BentoGrid = ({ className, children }) => {
  return (
    <div
      className={cn(
        "mx-auto grid max-w-7xl grid-cols-1 gap-4 md:grid-cols-3 md:auto-rows-[18rem] overflow-visible",
        className
      )}
    >
      {children}
    </div>
  );
};


export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  icon,
  isActive,
  hasActive,
  onActivate,
}) => {
  return (
    <motion.div
      layout
      onClick={onActivate}
      className={cn(
        "relative cursor-pointer row-span-1 flex flex-col justify-between space-y-4 rounded-xl border border-blue-700 bg-white p-4 shadow-input dark:border-white/[0.2] dark:bg-black",
        className
      )}
     animate={{
 scale: isActive ? 1.22 : 1,
  opacity: !isActive && hasActive ? 0.45 : 1,
  zIndex: isActive ? 40 : 1,
}}
      whileHover={{
        scale: isActive ? 1.08 : 1.02,
      }}
     transition={{
  type: "spring",
  stiffness: 220,
  damping: 28,
}}
    >
     
      {header}

      <div className="flex items-start gap-2">
   <div className="relative mt-2  text-blue-500 shrink-0">
    {icon}
  </div>

  <div className="flex flex-col">
    <span className="text-xl font-semibold text-foreground">
      {title}
    </span>
    <span className="text-sm text-muted-foreground">
      {description}
    </span>
  </div>
</div>

    </motion.div>
  );
};
