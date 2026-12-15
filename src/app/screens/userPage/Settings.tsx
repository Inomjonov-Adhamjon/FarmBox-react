import { Box } from "@mui/material";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import Button from "@mui/material/Button";
import { useGlobals } from "../../hooks/useGlobals";
import { ChangeEvent, useRef, useState } from "react";
import { MemberUpdateInput } from "../../../lib/types/member";
import { T } from "../../../lib/types/common";
import { sweetErrorHandling, sweetTopSmallSuccessAlert } from "../../../lib/sweetAlert";
import { Messages, profileImageUrl } from "../../../lib/config";
import MemberService from "../../services/Member.Service";

export function Settings() {
  const { authMember, setAuthMember } = useGlobals();
  const [memberImage, setMemberImage] = useState<string>(
    profileImageUrl(authMember?.memberImage),
  );
  const previewUrl = useRef<string | null>(null);
  const [memberUpdateInput, setMemberUpdateInput] =
    useState<MemberUpdateInput>({
      memberName: authMember?.memberName ?? "",
      memberPhone: authMember?.memberPhone ?? "",
      memberAddress: authMember?.memberAddress ?? "",
      memberDesc: authMember?.memberDesc ?? "",
    })


  // Handlers 
  const memberNameHandler = (e: T) => {
    setMemberUpdateInput((current) => ({ ...current, memberName: e.target.value }));
  }

  const memberPhoneHandler = (e: T) => {
    setMemberUpdateInput((current) => ({ ...current, memberPhone: e.target.value }));
  }
  const memberAddressHandler = (e: T) => {
    setMemberUpdateInput((current) => ({ ...current, memberAddress: e.target.value }));
  }
  const memberDescriptionHandler = (e: T) => {
    setMemberUpdateInput((current) => ({ ...current, memberDesc: e.target.value }));
  };


  const handleSubmitButton = async () => {
    try {
      if (!authMember) throw new Error(Messages.error2)
      if (!memberUpdateInput.memberName?.trim() || !memberUpdateInput.memberPhone?.trim()) {
        throw new Error(Messages.error3)
      }

      const member = new MemberService();
      const result = await member.updateMember(memberUpdateInput);
      setAuthMember(result);
      setMemberImage(profileImageUrl(result.memberImage));
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
      previewUrl.current = null;
      setMemberUpdateInput({
        memberName: result.memberName ?? "",
        memberPhone: result.memberPhone ?? "",
        memberAddress: result.memberAddress ?? "",
        memberDesc: result.memberDesc ?? "",
      });

      await sweetTopSmallSuccessAlert("Modified successfully", 700)
    } catch (err) {
      console.log(err);
      sweetErrorHandling(err).then()
    }
  };

  const handleImageViewer = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const fileType = file.type,
      validateImageTypes = ["image/jpg", "image/jpeg", "image/png"];

    if (!validateImageTypes.includes(fileType)) {
      sweetErrorHandling(Messages.error5).then();
    } else {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
      previewUrl.current = URL.createObjectURL(file);
      setMemberUpdateInput((current) => ({ ...current, memberImage: file }));
      setMemberImage(previewUrl.current);
    }

  }


  return (
    <Box className={"settings"}>
      <Box className={"member-media-frame"}>
        {memberImage ? (
          <img src={memberImage} className="mb-image" alt="Profile" />
        ) : (
          <AccountCircleIcon className="mb-image mb-image-placeholder" aria-hidden="true" />
        )}
        <div className={"media-change-box"}>
          <span>Upload image</span>
          <p>JPG, JPEG, PNG formats only!</p>
          <div className={"up-del-box"}>
            <Button component="label">
              <CloudDownloadIcon />
              <input type="file" hidden accept="image/jpeg,image/png" onChange={handleImageViewer} />
            </Button>
          </div>
        </div>
      </Box>
      <Box className={"input-frame"}>
        <div className={"long-input"}>
          <label className={"spec-label"}>Username</label>
          <input
            className={"spec-input mb-nick"}
            type="text"
            placeholder={authMember?.memberName}
            value={memberUpdateInput.memberName}
            name="memberName"
            onChange={memberNameHandler}
          />
        </div>
      </Box>
      <Box className={"input-frame"}>
        <div className={"short-input"}>
          <label className={"spec-label"}>Phone</label>
          <input
            className={"spec-input mb-phone"}
            type="text"
            placeholder={authMember?.memberPhone ?? "no Phone"}
            value={memberUpdateInput.memberPhone}
            name="memberPhone"
            onChange={memberPhoneHandler}
          />
        </div>
        <div className={"short-input"}>
          <label className={"spec-label"}>Address</label>
          <input
            className={"spec-input  mb-address"}
            type="text"
            placeholder={authMember?.memberAddress ? authMember.memberAddress : "no address"}
            value={memberUpdateInput.memberAddress}
            name="memberAddress"
            onChange={memberAddressHandler}
          />
        </div>
      </Box>
      <Box className={"input-frame"}>
        <div className={"long-input"}>
          <label className={"spec-label"}>Description</label>
          <textarea
            className={"spec-textarea mb-description"}
            placeholder={authMember?.memberDesc ? authMember.memberDesc : "no Description"}
            value={memberUpdateInput.memberDesc}
            name="memberDesc"
            onChange={memberDescriptionHandler}
          />
        </div>
      </Box>
      <Box className={"save-box"}>
        <Button variant={"contained"} onClick={handleSubmitButton}>Save</Button>
      </Box>
    </Box>
  );
}
