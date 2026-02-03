export interface EquipmentCustomFieldValue {
  CustomFieldID: number;
  Value?: string | number | boolean | null;
}

export interface CreateEquipmentPayload {
  POSID: number;
  EquipmentCategoryID: number;
  EquipmentTypeID: number;

  CustomFieldValues: EquipmentCustomFieldValue[];

  Documents: unknown[];
  POS: Record<string, unknown>;
  EquipmentType: Record<string, unknown>;
  PreferredProviders: unknown[];
  WorkOrders: unknown[];
}