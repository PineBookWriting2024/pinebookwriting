import React from "react";

export default function SnowFall() {
    return (
        <div className="christmas-hero-snow" aria-hidden="true">
            {Array.from({ length: 70 }, (_, index) => (
                <span
                    key={index}
                    style={{
                        left: ((index * 37) % 100) + "%",
                        fontSize: (4 + (index * 7) % 9) + "px",
                        opacity: 0.5 + (index % 6) / 10,
                        animationDuration: (12 + (index % 13)) + "s",
                        animationDelay: "-" + (index % 25) + "s",
                    }}
                >
                    {"\u2744"}
                </span>
            ))}
        </div>
    );
}
