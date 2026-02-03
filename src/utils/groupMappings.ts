export const EQUIPMENT_GROUP_MAPPINGS: any[] = [
    {
        equipmentGroup: 'Ventilo-Convecteur',
        category: { id: 3, label: '01. Clim / Chauffage / Electricité / Plomberie' },
        type: { id: 16, label: '01.12 VMC-CTA' }
    },
    {
        equipmentGroup: 'Luminaire',
        category: { id: 3, label: '01. Clim / Chauffage / Electricité / Plomberie' },
        type: { id: 20, label: '01.16 Éclairage intérieur' }
    },
    {
        equipmentGroup: 'Lavabo',
        category: { id: 3, label: '01. Clim / Chauffage / Electricité / Plomberie' },
        type: { id: 146, label: '01.24 Lavabo - Evier - Douches' }
    },
    {
        equipmentGroup: 'Distributeurs',
        category: { id: 12, label: '10. Nettoyage' },
        type: { id: 35, label: '10.01 Consommables' }
    },
    {
        equipmentGroup: 'Multicapteurs',
        category: { id: 28, label: '14. GTB Agences' },
        type: { id: 152, label: '01.44 GTC/GTB' }
    },
    {
        equipmentGroup: 'Ordinateurs',
        category: { id: 11, label: '09. Mobilier' },
        type: { id: 32, label: '09.01 Accessoires de bureau' }
    },
    {
        equipmentGroup: 'Porte-manteaux',
        category: { id: 11, label: '09. Mobilier' },
        type: { id: 32, label: '09.01 Accessoires de bureau' }
    },
    {
        equipmentGroup: 'Bureaux',
        category: { id: 11, label: '09. Mobilier' },
        type: { id: 31, label: '09.04 Mobilier de bureau' }
    },
    {
        equipmentGroup: 'Positions de travail',
        category: { id: 11, label: '09. Mobilier' },
        type: { id: 31, label: '09.04 Mobilier de bureau' }
    },
    {
        equipmentGroup: 'Stockage',
        category: { id: 11, label: '09. Mobilier' },
        type: { id: 33, label: '09.02 Divers' },
    },
    {
        equipmentGroup: 'Portes',
        category: { id: 15, label: '11. Etat des locaux intérieur' },
        type: { id: 56, label: '11.09 Menuiserie' },
    },
    {
        equipmentGroup: 'Panneaux solaires',
        category: { id: 3, label: '01. Clim / Chauffage / Electricité / Plomberie' },
        type: { id: 149, label: '01.41 Production Photovoltaique' }
    },
    {
        equipmentGroup: 'Stations de charge',
        category: { id: 3, label: '01. Clim / Chauffage / Electricité / Plomberie' },
        type: { id: 150, label: '01.42 Bornes IRVE' }
    },
    {
        equipmentGroup: 'Compteurs energie',
        category: { id: 4, label: '03. Compteurs' },
        type: { id: 18, label: '03.02 Electricité' }
    },
];


export function getMappingByEquipmentGroup(group: string): { equipmentGroup: string; category: { id: number; label: string }; type: { id: number; label: string } } | undefined {
    return EQUIPMENT_GROUP_MAPPINGS.find(
        m => m.equipmentGroup.toLowerCase() === group.toLowerCase()
    );
}