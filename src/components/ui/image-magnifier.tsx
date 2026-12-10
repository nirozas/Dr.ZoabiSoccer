
import React, { useState } from "react";

interface ImageMagnifierProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    zoomLevel?: number;
}

export const ImageMagnifier = ({
    src,
    alt,
    className,
    zoomLevel = 2,
    ...props
}: ImageMagnifierProps) => {
    const [zoomable, setZoomable] = useState(false);
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const handleMouseLeave = () => {
        setZoomable(false);
    };

    const handleClick = () => {
        setZoomable(!zoomable);
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - left) / width) * 100;
        const y = ((e.clientY - top) / height) * 100;
        setPosition({ x, y });
    };

    return (
        <div
            className={`relative overflow-hidden ${zoomable ? "cursor-zoom-out" : "cursor-zoom-in"} ${className}`}
            onClick={handleClick}
            onMouseLeave={handleMouseLeave}
            onMouseMove={handleMouseMove}
        >
            <img
                src={src}
                alt={alt}
                className={`w-full h-full object-contain transition-transform duration-200 ease-out pointer-events-none`}
                style={{
                    transformOrigin: `${position.x}% ${position.y}%`,
                    transform: zoomable ? `scale(${zoomLevel})` : "scale(1)",
                }}
                {...props}
            />
        </div>
    );
};
