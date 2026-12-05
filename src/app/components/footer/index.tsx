import React from "react";
import { Container } from "@mui/material";
import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <footer className="farmbox-footer">
            <Container className="farmbox-footer-container">
                <div className="farmbox-footer-main">
                    <div className="farmbox-footer-brand">
                        <Link to="/" className="farmbox-footer-logo" aria-label="FarmBox home">
                            <img src="/icons2/FarmBox.logo.png" alt="FarmBox" />
                        </Link>
                        <p>
                            Connecting you with local growers and trusted stores for everyday freshness.
                        </p>
                        <Link to="/stores" className="farmbox-footer-cta">
                            Explore our stores <span aria-hidden="true">→</span>
                        </Link>
                    </div>

                    <nav className="farmbox-footer-links" aria-label="Footer navigation">
                        <h2>Explore</h2>
                        <Link to="/">Home</Link>
                        <Link to="/products">Products</Link>
                        <Link to="/stores">Stores</Link>
                    </nav>

                    <div className="farmbox-footer-help">
                        <h2>Here to help</h2>
                        <p>
                            Questions about shopping or your order? Find answers in our Help Center.
                        </p>
                        <Link to="/help">
                            Visit Help Center <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                </div>

                <div className="farmbox-footer-bottom">
                    <span>© {new Date().getFullYear()} FarmBox. All rights reserved.</span>
                    <span>Fresh from farm to table.</span>
                </div>
            </Container>
        </footer>
    );
}
