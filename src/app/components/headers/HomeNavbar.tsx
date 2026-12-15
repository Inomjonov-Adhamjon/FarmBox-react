import HomeEventsCarousel from "../../screens/homePage/HomeEventsCarousel";
import SiteNavbar, { SiteNavbarProps } from "./SiteNavbar";

export default function HomeNavbar(props: SiteNavbarProps) {

    return (
        <>
            <SiteNavbar {...props} />
            <HomeEventsCarousel />
        </>
    );
}
