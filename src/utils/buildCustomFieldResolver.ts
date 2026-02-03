import { EquipmentCustomField } from '../interfaces/api/ICustomFieldApi';

export function buildCustomFieldResolver(
    fields: EquipmentCustomField[]
) {
    const byCode = new Map<string, EquipmentCustomField>();
    const byName = new Map<string, EquipmentCustomField>();

    for (const field of fields) {
        if (field.Code) byCode.set(field.Code, field);
        byName.set(field.Name, field);
    }

    return {
        byCode,
        byName,
    };
}