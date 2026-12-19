"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { motionTokens } from "@/components/motion/motion-config";

type MotionLinkProps = {
  href: string;
  className?: string;
  children: React.ReactNode;
};

export function MotionLink({ href, className, children }: MotionLinkProps) {
  return (
    <motion.span
      className="motion-link"
      whileHover={{ y: -1 }}
      transition={{ duration: motionTokens.duration.micro, ease: [...motionTokens.ease.ui] }}
    >
      <Link href={href} className={className}>
        {children}
      </Link>
    </motion.span>
  );
}
