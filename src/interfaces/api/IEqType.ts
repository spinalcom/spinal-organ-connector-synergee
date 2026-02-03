
/**
 * EqType interface representing the structure of an equipment type object.
 * CategoryID links to the corresponding equipment category.
 * Label_Fr is the only important label and looks like xx.yy <name> xx being the category label and yy the type ( not the same as ID , just a numbering within the category)
 */
export interface IEqType {
    ID: number;
    CategoryID: number;
    Label_Fr: string;
    Label_En: string;
    Label_Nl: string;
    Label_Es: string;
    Label_De: string;
    Label_It: string;
    Description: string | null;
    EquipmentByDefault: boolean;
}