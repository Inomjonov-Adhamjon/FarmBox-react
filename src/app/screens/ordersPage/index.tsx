import { useState, SyntheticEvent, useEffect } from "react";
import { Container, Stack, Box } from "@mui/material";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import TabContext from "@mui/lab/TabContext";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import PausedOrders from "./PausedOrders";
import ProcessOrders from "./ProcessOrders";
import FinishedOrders from "./FinishedOrders";
import { useDispatch } from "react-redux";
import { setPausedOrders, setProcessOrders, setFinishedOrders } from "./slice";
import { OrderStatus } from "../../../lib/enums/order.enum";
import OrderService from "../../services/Order.service";
import { useGlobals } from "../../hooks/useGlobals";
import "../../../css/order.css";
import { useHistory } from "react-router-dom";
import { profileImageUrl } from "../../../lib/config";
import { MemberType } from "../../../lib/enums/member.enum";

export default function OrdersPage() {
  const dispatch = useDispatch();
  const { orderBuilder, authMember } = useGlobals();
  const history = useHistory();
  const [value, setValue] = useState("1");

  useEffect(() => {
    const order = new OrderService()

    order
      .getMyOrders({ page: 1, limit: 5, orderStatus: OrderStatus.PAUSE })
      .then(data => dispatch(setPausedOrders(data)))
      .catch((err) => console.log(err));

    order
      .getMyOrders({ page: 1, limit: 5, orderStatus: OrderStatus.PROCESS })
      .then(data => dispatch(setProcessOrders(data)))
      .catch((err) => console.log(err));

    order
      .getMyOrders({ page: 1, limit: 5, orderStatus: OrderStatus.FINISH })
      .then(data => dispatch(setFinishedOrders(data)))
      .catch((err) => console.log(err))

  }, [dispatch, orderBuilder])


  /** HANDLERS **/
  const handleChange = (e: SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };
  if (!authMember) history.push("/");
  return (
    <div className={"order-page"}>
      <Container className="order-container">
        <Stack className={"order-left"}>
          <TabContext value={value}>
            <Box className={"order-nav-frame"}>
              <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
                <Tabs
                  value={value}
                  onChange={handleChange}
                  aria-label="basic tabs example"
                  className={"table_list"}
                >
                  <Tab label="PAUSED ORDERS" value={"1"} />
                  <Tab label="PROCESS ORDERS" value={"2"} />
                  <Tab label="FINISHED ORDERS" value={"3"} />
                </Tabs>
              </Box>
            </Box>
            <Stack className={"order-main-content"}>
              <PausedOrders setValue={setValue} />
              <ProcessOrders setValue={setValue} />
              <FinishedOrders />
            </Stack>
          </TabContext>
        </Stack>

        <Stack className={"order-right"}>
          <Box className={"order-info-box"}>
            <Box className={"member-box"}>
              <div className={"order-user-img"}>
                {authMember?.memberImage ? (
                  <img
                    src={profileImageUrl(authMember.memberImage)}
                    className="order-user-avatar"
                    alt={authMember.memberName ?? "Account"}
                  />
                ) : (
                  <AccountCircleIcon className="order-user-avatar order-user-avatar-placeholder" />
                )}
                <div className={"order-user-icon-box"}>
                  {authMember?.memberType === MemberType.RESTAURANT ? (
                    <StorefrontOutlinedIcon className="order-user-prof-img" />
                  ) : (
                    <PersonOutlineIcon className="order-user-prof-img" />
                  )}
                </div>
              </div>
              <span className={"order-user-name"}>{authMember?.memberName}</span>
              <span className={"order-user-prof"}>{authMember?.memberType}</span>
            </Box>
            <Box className={"liner"}></Box>
            <Box className={"order-user-address"}>
              <div style={{ display: "flex" }}>
                <LocationOnIcon />
              </div>
              <div className={"spec-address-txt"}>{authMember?.memberAddress ? authMember.memberAddress : "no Address"}</div>
            </Box>
          </Box>
          <Box className={"order-info-box"}>
            <input
              type={"text"}
              name={"cardNumber"}
              placeholder={"Card number : **** 4090 2002 7495"}
              className={"card-input"}
            />
            <div className="card-input-row">
              <input
                type={"text"}
                name={"cardPeriod"}
                placeholder={"07 / 24"}
                className={"card-half-input"}
              />
              <input
                type={"text"}
                name={"cardCVV"}
                placeholder={"CVV : 010"}
                className={"card-half-input"}
              />
            </div>
            <input
              type={"text"}
              name={"cardCreator"}
              placeholder={"Justin Robertson"}
              className={"card-input"}
            />
            <div className={"cards-box"}>
              <CreditCardIcon aria-hidden="true" />
              <span>Card payment</span>
            </div>
          </Box>
        </Stack>
      </Container>
    </div>
  );
}
