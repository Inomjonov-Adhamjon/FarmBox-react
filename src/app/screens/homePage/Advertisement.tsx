import React from "react";
import { ArrowForward } from "@mui/icons-material";
import { NavLink } from "react-router-dom";

export default function Advertisement() {
    return (
        <section className="ads-farmbox-frame" aria-label="FarmBox advertisement">
            <video
                className="ads-farmbox-video"
                autoPlay
                loop
                muted
                playsInline
                aria-hidden="true"
            >
                <source src="/video/video.mp4" type="video/mp4" />
            </video>
            <div className="ads-farmbox-content">
                <p className="ads-farmbox-eyebrow">From the field to your table</p>
                <h2 className="ads-farmbox-title">
                    Good food grows
                    <span>with care.</span>
                </h2>
                <NavLink className="ads-farmbox-link" to="/stores">
                    Meet our farm stores
                    <ArrowForward aria-hidden="true" />
                </NavLink>
            </div>
        </section>
    );
}
