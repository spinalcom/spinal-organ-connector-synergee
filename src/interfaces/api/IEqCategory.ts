export interface IEqCategory {
    ID: number;
    Label_Fr: string;
    Label_En: string;
    Label_Nl: string;
    Label_Es: string;
    Label_De: string;
    Label_It: string;
    Description: string | null;
    DepartmentID: number | null;
    EstimatedCost: number;
    IsBudgetCorrectiveSpecific: boolean;
    BudgetSpecificStartDate: string | null;
    BudgetSpecificEndDate: string | null;
}