import { useEffect, useState } from 'react';
/* eslint-disable no-unused-vars */
import { motion } from 'framer-motion';

const CustomCursor = () => {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [isHovering, setIsHovering] = useState(false);

    useEffect(() => {
        const updateMousePosition = (e) => {
            setMousePosition({ x: e.clientX, y: e.clientY });
        };

        const handleMouseOver = (e) => {
            // Scale up the cursor when hovering over interactive elements
            if (
                e.target.tagName.toLowerCase() === 'button' ||
                e.target.tagName.toLowerCase() === 'a' ||
                e.target.closest('button') ||
                e.target.closest('a') ||
                e.target.closest('input') ||
                e.target.closest('select') ||
                e.target.closest('textarea') ||
                e.target.closest('.cursor-pointer') ||
                e.target.tagName.toLowerCase() === 'input'
            ) {
                setIsHovering(true);
            } else {
                setIsHovering(false);
            }
        };

        window.addEventListener('mousemove', updateMousePosition);
        window.addEventListener('mouseover', handleMouseOver);

        return () => {
            window.removeEventListener('mousemove', updateMousePosition);
            window.removeEventListener('mouseover', handleMouseOver);
        };
    }, []);

    return (
        <>
            {/* Main center dot */}
            <motion.div
                className="fixed top-0 left-0 w-2.5 h-2.5 bg-[#FF6B2B] rounded-full pointer-events-none z-[9999] shadow-[0_0_10px_2px_#FF6B2B]"
                animate={{
                    x: mousePosition.x - 5,
                    y: mousePosition.y - 5,
                    scale: isHovering ? 0 : 1,
                    opacity: isHovering ? 0 : 1,
                }}
                transition={{ type: 'tween', ease: 'linear', duration: 0 }}
            />

            {/* Outer following ring / highlight */}
            <motion.div
                className="fixed top-0 left-0 w-10 h-10 border-2 border-[#FF6B2B]/60 rounded-full pointer-events-none z-[9998] flex items-center justify-center"
                animate={{
                    x: mousePosition.x - 20,
                    y: mousePosition.y - 20,
                    scale: isHovering ? 1.5 : 1,
                    backgroundColor: isHovering ? 'rgba(255, 107, 43, 0.15)' : 'transparent',
                    borderColor: isHovering ? 'rgba(255, 107, 43, 1)' : 'rgba(255, 107, 43, 0.6)'
                }}
                transition={{ type: 'spring', stiffness: 200, damping: 20, mass: 0.5 }}
            />
        </>
    );
};

export default CustomCursor;
