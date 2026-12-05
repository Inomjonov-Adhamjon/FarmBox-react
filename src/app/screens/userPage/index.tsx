import { Box, Container, Stack } from "@mui/material";
import { Settings } from "./Settings";
import { useHistory } from "react-router-dom";
import { useGlobals } from "../../hooks/useGlobals";
import "../../../css/userPage.css";
import { MemberType } from "../../../lib/enums/member.enum";
import MemberProfileCard from "./MemberProfileCard";
import StorePage from "../storePage";

export default function UserPage() {
  const history = useHistory();
  const { authMember } = useGlobals();

  if (!authMember) {
    history.push("/");
    return null;
  }

  if (authMember.memberType === MemberType.SHOP) return <StorePage />;

  return (
    <div className="user-page">
      <Container>
        <Stack className="my-page-frame">
          <Stack className="my-page-left">
            <Box display="flex" flexDirection="column">
              <Box className="menu-name">Modify Member Details</Box>
              <Box className="menu-content">
                <Settings />
              </Box>
            </Box>
          </Stack>
          <Stack className="my-page-right">
            <MemberProfileCard />
          </Stack>
        </Stack>
      </Container>
    </div>
  );
}
