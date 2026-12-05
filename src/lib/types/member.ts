import { MemberStatus, MemberType, StoreStatus, StoreType } from "../enums/member.enum";

export interface AuthMember {
    _id: string;
    memberType: MemberType;
    memberName: string;
    memberPhone: string;
    memberAddress?: string;
    memberDesc?: string;
    memberImage?: string;
    storeType?: StoreType;
}

export interface Member extends AuthMember {
    memberStatus: MemberStatus;
    memberPassword?: string;
    createdAt: Date;
    updatedAt: Date;
}


export interface MemberInput {
    memberType: MemberType.USER;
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
    memberType: MemberType.SHOP;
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
    memberType: MemberType.USER;
    memberName: string;
    memberPassword: string;
}

export interface StoreLoginInput {
    memberType: MemberType.SHOP;
    storeName: string;
    storePassword: string;
}

export interface MemberUpdateInput {
    _id?: string;
    memberStatus?: MemberStatus;
    memberName?: string;
    memberPhone?: string;
    memberPassword?: string;
    memberAddress?: string;
    memberDesc?: string;
    memberImage?: string;

}

export interface StoreProfileUpdateInput {
    storeName?: string;
    storePhone?: string;
    storeAddress?: string;
    storeDesc?: string;
    storeImage?: File;
}