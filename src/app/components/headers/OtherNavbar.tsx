import SiteNavbar, { SiteNavbarProps } from "./SiteNavbar";

export default function OtherNavbar(props: SiteNavbarProps) {
    return (
        <>
            <SiteNavbar {...props} />
            <div
                className="other-navbar-backdrop"
                aria-hidden="true"
                style={{ backgroundImage: "url('/images/otherNavbar-back.png')" }}
            />
        </>
    );
}
