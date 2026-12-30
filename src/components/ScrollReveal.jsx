import { motion } from 'framer-motion';

/**
 * Lightweight GPU-accelerated scroll reveal using Framer Motion whileInView.
 */
const ScrollReveal = ({
    children,
    className = '',
    delay = 0,
    y = 14,
}) => {
    return (
        <motion.div
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

export default ScrollReveal;
