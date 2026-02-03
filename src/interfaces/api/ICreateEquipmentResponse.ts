export interface ICreateEquipmentResponse {
    EquipmentType: {
        Links: null;
        ID: number;
        Name: string;
        Description: string | null;
        EquipmentCategoryID: number;
        DefaultAllPos: boolean;
    };
    Links: null;
    CustomFieldValues: Array<{
        _links: Record<string, unknown>;
        ID: number;
        Code: string | null;
        CustomFieldCategoryLocalized: string;
        Value: string | null;
        CustomFieldID: number;
        CustomFieldListID: number | null;
        _embedded: Record<string, unknown>;
    }>;
    Documents: null;
    ID: number;
    Location: string | null;
    Condition: string | null;
    LastDeadline: string | null;
    LastModifiedDate: string | null;
    ModifiedByID: number | null;
    ModifiedByName: string;
    CategoryName: string | null;
    PosName: string | null;
    POSID: number;
    EquipmentTypeID: number;
}