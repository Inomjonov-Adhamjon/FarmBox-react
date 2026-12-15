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
            const result = await axios.get<Store | { store: Store }>(`${this.path}/detail`, {
                withCredentials: true,
            });
            const store = "store" in result.data ? result.data.store : result.data;
            if (!store?.storeType) {
                throw new Error("The authenticated account is not a store.");
            }
            return store;
        } catch (err) {
            console.log("error, getCurrentStore:", err);
            throw err;
        }
    }

    public async getCurrentMember(): Promise<Member> {
        const result = await axios.get<Member | { member: Member }>(`${this.path}/detail`, {
            withCredentials: true,
        });
        const member = "member" in result.data ? result.data.member : result.data;
        if (!member || "storeType" in member) {
            throw new Error("The authenticated account is not a member.");
        }
        return member;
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


    public async updateMember(input: MemberUpdateInput): Promise<AuthMember> {
        try {
            const formData = new FormData();
            formData.append("memberName", input.memberName || "")
            formData.append("memberPhone", input.memberPhone || "")
            formData.append("memberAddress", input.memberAddress || "")
            formData.append("memberDesc", input.memberDesc || "")
            if (input.memberImage instanceof File) {
                formData.append("memberImage", input.memberImage);
            }

            const result = await axios(`${serverApi}/update`, {
                method: "POST",
                data: formData,
                withCredentials: true,
            });
            console.log("member", result);

            const responseAccount = result.data.member ?? result.data;
            let member: Member | Store;
            try {
                // The update endpoint may return only a success message. Read the saved
                // profile so the new image path is available to both profile views.
                member = await this.getCurrentMember();
            } catch {
                member = responseAccount;
            }
            const authMember = this.toAuthMember(member);
            localStorage.setItem("memberData", JSON.stringify(authMember));
            return authMember;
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
            });
            let account: Store | Member = result.data.store ?? result.data.member ?? result.data;
            try {
                account = await this.getCurrentStore();
            } catch {
                // Keep the update response if the profile detail endpoint is unavailable.
            }
            const authMember = this.toAuthMember(account);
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
