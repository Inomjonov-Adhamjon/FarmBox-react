import { MemberStatus, MemberType } from "../enums/member.enum";

export interface Member {
    _id: string;
    memberType: MemberType;
    memberStatus: MemberStatus;
    memberName: string;
    memberPhone: string;
    memberPassword?: string;
    memberAddress?: string;
    memberDesc?: string;
    memberImage?: string;
    createdAt: Date;
    updatedAt: Date;

}


export interface MemberInput {
    memberType?: MemberType;
    memberStatus?: MemberStatus;
    memberName: string;
    memberPhone: string;
    memberPassword: string;
    memberAddress?: string;
    memberDesc?: string;
    memberImage?: string;

}

export interface Store {
    _id: string;
    memberType: MemberType;
    storeType: StoreType;
    storeStatus?: StoreStatus;
    storeName: string;
    storePassword?: string;
    storePhone: string;
    storeAddress?: string;
    storeDesc?: string;
    storeImage?: string;
    storePoints: number

}


export interface StoreInput {
    memberType: MemberType;
    storeStatus?: StoreStatus;
    storeType: StoreType;
    storeName: string;
    storePassword: string;
    storePhone: string;
    storeAddress?: string;
    storeDesc?: string;
    storeImage?: string;
    storePoints?: number


}

export interface LoginInput {
    memberName: string;
    memberPassword: string;
}

export interface MemberUpdateInput {
    _id: string;
    memberStatus?: MemberStatus;
    memberName?: string;
    memberPhone?: string;
    memberPassword?: string;
    memberAddress?: string;
    memberDesc?: string;
    memberImage?: string;

}