import axios from "axios"
import { serverApi } from "../../lib/config"
import { AuthMember, LoginInput, Member, MemberInput, MemberUpdateInput, Store, StoreInput, StoreLoginInput, StoreProfileUpdateInput } from "../../lib/types/member";
import { MemberType } from "../../lib/enums/member.enum";

class MemberService {
    private readonly path: string

    constructor() {
        this.path = serverApi;
    }

    public async getTopStores(): Promise<Store[]> {
        try {
            const url = this.path + "/top-stores";

            const result = await axios.get(url);
            console.log("getTopStores", result);

            return result.data;

        } catch (err) {
            console.log("error, getTopStores:", err)
            throw err;
        }
    }

    public async getStores(): Promise<Store[]> {
        try {
            const url = this.path + "/stores";
            const result = await axios.get(url);
            return result.data;
        } catch (err) {
            console.log("error, getStores:", err);
            throw err;
        }
    }

    public async getCurrentStore(): Promise<Store> {
        try {
            const result = await axios.get<Store>(`${this.path}/detail`, {
                withCredentials: true,
            });
            if (!result.data.storeType) {
                throw new Error("The authenticated account is not a store.");
            }
            return result.data;
        } catch (err) {
            console.log("error, getCurrentStore:", err);
            throw err;
        }
    }

    public async getStoreById(storeId: string): Promise<Store> {
        try {
            const result = await axios.get<Store>(
                `${this.path}/stores/${encodeURIComponent(storeId)}`
            );
            return result.data;
        } catch (err) {
            console.log("error, getStoreById:", err);
            throw err;
        }
    }


    public async signup(input: MemberInput | StoreInput): Promise<AuthMember> {
        try {
            const url = this.path + "/signup"
            const result = await axios.post(url, input, { withCredentials: true })
            const account: Member | Store = result.data.member ?? result.data;
            const authMember = this.toAuthMember(account);
            localStorage.setItem("memberData", JSON.stringify(authMember))
            return authMember
        } catch (err) {
            console.log("signup error", err);
            throw err;
        }
    };


    public async login(input: LoginInput | StoreLoginInput): Promise<AuthMember> {
        try {
            const url = this.path + "/login"
            const result = await axios.post(url, input, { withCredentials: true })
            const account: Member | Store = result.data.member ?? result.data;
            const authMember = this.toAuthMember(account);
            localStorage.setItem("memberData", JSON.stringify(authMember))
            return authMember
        } catch (err) {
            console.log("login error", err);
            throw err;
        }
    };


    public async logout(): Promise<void> {
        try {
            const url = this.path + "/logout"
            const result = await axios.post(url, {}, { withCredentials: true })
            console.log("logout", result)

            localStorage.removeItem("memberData");
        } catch (err) {
            console.log("logout error", err);
            throw err;
        }
    };


    public async updateMember(input: MemberUpdateInput): Promise<Member> {
        try {
            const formData = new FormData();
            formData.append("memberName", input.memberName || "")
            formData.append("memberPhone", input.memberPhone || "")
            formData.append("memberAddress", input.memberAddress || "")
            formData.append("memberDesc", input.memberDesc || "")
            formData.append("memberImage", input.memberImage || "");

            const result = await axios(`${serverApi}/update`, {
                method: "POST",
                data: formData,
                withCredentials: true,
                headers: {
                    "Content-type": "multipart/form-data",
                },
            });
            console.log("member", result);

            const member: Member = result.data;

            localStorage.setItem("memberData", JSON.stringify(member))
            return member;
        } catch (err) {
            console.log("signup updateMember", err);
            throw err;
        }
    };

    public async updateStoreProfile(input: StoreProfileUpdateInput): Promise<AuthMember> {
        try {
            const formData = new FormData();
            formData.append("storeName", input.storeName || "");
            formData.append("storePhone", input.storePhone || "");
            formData.append("storeAddress", input.storeAddress || "");
            formData.append("storeDesc", input.storeDesc || "");
            if (input.storeImage) formData.append("storeImage", input.storeImage);

            const result = await axios.post(`${this.path}/update`, formData, {
                withCredentials: true,
                headers: { "Content-Type": "multipart/form-data" },
            });
            const authMember = this.toAuthMember(result.data);
            localStorage.setItem("memberData", JSON.stringify(authMember));
            return authMember;
        } catch (err) {
            console.log("updateStoreProfile error", err);
            throw err;
        }
    }

    private toAuthMember(account: Member | Store): AuthMember {
        if ("storeName" in account) {
            return {
                _id: account._id,
                memberType: MemberType.SHOP,
                memberName: account.storeName,
                memberPhone: account.storePhone,
                memberAddress: account.storeAddress,
                memberDesc: account.storeDesc,
                memberImage: account.storeImage,
                storeType: account.storeType,
            };
        }

        return account;
    }

}

export default MemberService;