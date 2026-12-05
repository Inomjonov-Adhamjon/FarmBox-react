import { ArrowForward } from "@mui/icons-material";
import { Container } from "@mui/material";
import { NavLink } from "react-router-dom";
import SiteNavbar, { SiteNavbarProps } from "./SiteNavbar";

export default function HomeNavbar(props: SiteNavbarProps) {

    return (
        <>
            <SiteNavbar {...props} />

            <section className="home-hero">
                <Container className="home-hero-inner">
                    <div className="home-hero-copy">
                        <h1>
                            <span className="home-hero-lead-in">DISCOVER THE BEAUTY OF</span>
                            <span className="home-hero-highlight">Freshness</span>
                            <span className="home-hero-closing">in Every Season.</span>
                        </h1>
                        <div className="home-hero-divider" aria-hidden="true" />
                        <p className="home-hero-description">
                            Bringing Korea’s finest seasonal produce straight from local farms to your table.
                        </p>
                        <div className="home-hero-actions">
                            <NavLink className="home-hero-primary-cta" to="/products">
                                Browse the harvest
                                <ArrowForward fontSize="small" />
                            </NavLink>
                            <NavLink className="home-hero-secondary-cta" to="/stores">
                                Meet our farmers
                            </NavLink>
                        </div>
                    </div>
                    <div className="home-hero-art" aria-hidden="true">
                        <div className="home-hero-circle" />
                        <img src="/images/IMG_8953.PNG" alt="" />
                    </div>
                </Container>
            </section>
        </>
    );
}
