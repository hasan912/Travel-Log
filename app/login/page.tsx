'use client'

import { AuthForm } from '@/components/auth-form'
import { motion } from 'framer-motion'

export default function LoginPage() {
  return (
    <div className="flex h-[98vh] items-center justify-center bg-background px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <AuthForm />
      </motion.div>
    </div>
  )
}
