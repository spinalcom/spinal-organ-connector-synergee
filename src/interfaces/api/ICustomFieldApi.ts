export type CustomFieldValueType =
    | 'Text'
    | 'Date'
    | 'Number'
    | 'Boolean'
    | 'List';

export interface CustomFieldPossibleValue {
    ID?: number;
    Label?: string;
    Value?: string;
}

export interface EquipmentCustomField {
    ID: number;
    ValueType: CustomFieldValueType;
    Code: string | null;
    Name: string;
    IsForAnonymous: boolean;
    IsVisible: boolean;
    Position: number;
    ScopeType: string | null;
    _embedded: {
        PossibleValues: CustomFieldPossibleValue[];
    };
}

export interface EquipmentCustomFieldResponse {
    _links: Record<string, unknown>;
    _embedded: {
        Items: EquipmentCustomField[];
    };
}