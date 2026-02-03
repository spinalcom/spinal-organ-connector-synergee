
export interface ICustomField {
    CFID: number;
    CFName: string;
    TextValue: string | null;
    DateValue: string | null;
    ListID: number | null;
}

export interface IEq {
    ID: number;
    PosID: number;
    CategoryID: number;
    EquipmentTypeID: number;
    LastDeadline: string | null;
    Location: string | null;
    Name: string;
    InstallationDate: string | null;
    LastVisit: string | null;
    EndOfWarranty: string | null;
    Comments: string;
    CustomFields: ICustomField[];
}